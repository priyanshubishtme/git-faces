import { requireAccount } from "@/lib/access";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const ALLOWED_PATH =
  /^(README\.md|\.github\/workflows\/gitfaces\.yml|gitfaces\/[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*)$/;

const PublishSchema = z
  .object({
    username: z.string().max(39).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i),
    markdown: z.string().min(1).max(100_000).optional(),
    files: z
      .record(z.string().max(180), z.string().max(200_000))
      .optional(),
    accessToken: z.string().optional(),
  })
  .refine((d) => d.markdown || (d.files && Object.keys(d.files).length > 0), {
    message: "Provide markdown or files to publish.",
  });

function isSafePath(path: string) {
  return (
    ALLOWED_PATH.test(path) &&
    !path.includes("..") &&
    !path.startsWith("/") &&
    !path.includes("\\")
  );
}

function githubError(res: Response, fallback: string) {
  if (res.status === 429) {
    return NextResponse.json(
      { error: "GitHub limit reached, try later." },
      { status: 429 },
    );
  }
  if (res.status === 401) {
    return NextResponse.json(
      { error: "GitHub rejected this token. Check that it is valid and has not expired." },
      { status: 401 },
    );
  }
  if (res.status === 403) {
    if (res.headers.get("x-ratelimit-remaining") === "0") {
      return NextResponse.json(
        { error: "GitHub limit reached, try later." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      {
        error:
          "Token lacks permission. Grant Contents (read & write), Pull requests (read & write), and Workflows (read & write).",
      },
      { status: 403 },
    );
  }
  return NextResponse.json({ error: fallback }, { status: 502 });
}

export async function POST(request: NextRequest) {
  const denial = requireAccount(request);
  if (denial) return denial;

  const body = await request.json().catch(() => null);
  const parsed = PublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid publish payload." },
      { status: 400 },
    );
  }

  const { username, markdown, files: incomingFiles, accessToken } = parsed.data;
  const entries: Record<string, string> = incomingFiles
    ? { ...incomingFiles }
    : { "README.md": markdown! };

  const paths = Object.keys(entries);
  if (paths.length > 100 || !paths.every(isSafePath)) {
    return NextResponse.json(
      { error: "Invalid file path in publish bundle." },
      { status: 400 },
    );
  }

  const totalBytes = paths.reduce((sum, p) => sum + entries[p].length, 0);
  if (totalBytes > 4_000_000) {
    return NextResponse.json(
      { error: "Bundle exceeds 4 MB limit." },
      { status: 413 },
    );
  }

  const authHeaderToken = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");
  const token = (authHeaderToken || accessToken || "").trim();

  if (!token) {
    return NextResponse.json(
      {
        status: "auth_required",
        message:
          "Provide a GitHub token with Contents, Pull requests, and Workflows write access to open a pull request on your profile repository. Nothing changes on main until you merge it.",
      },
      { status: 401 },
    );
  }

  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "git-faces-app",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const repoBase = `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(username)}`;

  try {
    const repoRes = await fetch(repoBase, { headers, cache: "no-store" });
    if (repoRes.status === 404) {
      return NextResponse.json(
        {
          error: `Profile repository ${username}/${username} does not exist yet. Create a public repo named "${username}" on GitHub first.`,
        },
        { status: 404 },
      );
    }
    if (!repoRes.ok) {
      return githubError(repoRes, "Could not read your profile repository.");
    }
    const repoData = (await repoRes.json()) as { default_branch?: string };
    const defaultBranch = repoData.default_branch || "main";

    const refRes = await fetch(
      `${repoBase}/git/ref/heads/${encodeURIComponent(defaultBranch)}`,
      { headers, cache: "no-store" },
    );
    if (!refRes.ok) {
      return githubError(refRes, "Could not read default branch reference.");
    }
    const refData = (await refRes.json()) as { object?: { sha?: string } };
    const baseSha = refData.object?.sha;
    if (!baseSha) {
      return NextResponse.json(
        {
          error: `Repository ${username}/${username} appears empty. Add an initial README.md on GitHub first.`,
        },
        { status: 400 },
      );
    }

    const baseCommitRes = await fetch(`${repoBase}/git/commits/${baseSha}`, {
      headers,
      cache: "no-store",
    });
    if (!baseCommitRes.ok) {
      return githubError(baseCommitRes, "Could not read base commit.");
    }
    const baseCommit = (await baseCommitRes.json()) as {
      tree?: { sha?: string };
    };
    const baseTreeSha = baseCommit.tree?.sha;
    if (!baseTreeSha) {
      return NextResponse.json(
        { error: "Could not read base tree." },
        { status: 502 },
      );
    }

    const treeRes = await fetch(`${repoBase}/git/trees`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: paths.map((path) => ({
          path,
          mode: "100644",
          type: "blob",
          content: entries[path],
        })),
      }),
    });
    if (!treeRes.ok) {
      return githubError(
        treeRes,
        "Could not upload files to GitHub. Check token permissions (Workflows write is required for .github/workflows/gitfaces.yml).",
      );
    }
    const treeData = (await treeRes.json()) as { sha?: string };
    if (!treeData.sha) {
      return NextResponse.json(
        { error: "GitHub did not return a tree SHA." },
        { status: 502 },
      );
    }

    const commitRes = await fetch(`${repoBase}/git/commits`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        message: "Update profile README with GitFaces",
        tree: treeData.sha,
        parents: [baseSha],
      }),
    });
    if (!commitRes.ok) {
      return githubError(commitRes, "Could not create commit on GitHub.");
    }
    const commitData = (await commitRes.json()) as { sha?: string };
    if (!commitData.sha) {
      return NextResponse.json(
        { error: "GitHub did not return a commit SHA." },
        { status: 502 },
      );
    }

    const branchName = `gitfaces/readme-${Date.now()}`;
    const branchRes = await fetch(`${repoBase}/git/refs`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ref: `refs/heads/${branchName}`,
        sha: commitData.sha,
      }),
    });
    if (!branchRes.ok) {
      return githubError(branchRes, "Could not create branch on GitHub.");
    }

    const hasWorkflow = paths.includes(".github/workflows/gitfaces.yml");
    const prRes = await fetch(`${repoBase}/pulls`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: "Update profile README with GitFaces",
        body: [
          "This pull request adds your GitFaces `README.md`, local SVG images in `gitfaces/`" +
            (hasWorkflow
              ? ", and `.github/workflows/gitfaces.yml` for daily updates."
              : "."),
          "",
          "**Before merging:** Review the `README.md` diff so any existing sections (such as a custom snake animation) are kept.",
          hasWorkflow
            ? "\n**After merging:** Allow Actions write permissions in **Settings → Actions → General**, then run **Refresh GitFaces** once from the **Actions** tab."
            : "",
        ].join("\n"),
        head: branchName,
        base: defaultBranch,
      }),
    });
    if (!prRes.ok) {
      return githubError(
        prRes,
        "Files were committed to a branch, but opening the pull request failed.",
      );
    }
    const prData = (await prRes.json()) as {
      html_url?: string;
      number?: number;
    };

    return NextResponse.json({
      status: "pr_created",
      prUrl: prData.html_url,
      prNumber: prData.number,
      branch: branchName,
      fileCount: paths.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to open pull request on GitHub." },
      { status: 502 },
    );
  }
}
