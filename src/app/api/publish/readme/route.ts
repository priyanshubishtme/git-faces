import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const PublishSchema = z.object({
  username: z.string().max(39).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i),
  markdown: z.string().min(1).max(100_000),
  accessToken: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = PublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid publish payload." }, { status: 400 });
  }

  const { username, markdown, accessToken } = parsed.data;
  const authHeaderToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = accessToken || authHeaderToken;

  if (!token) {
    return NextResponse.json(
      {
        status: "auth_required",
        message:
          "Sign in with GitHub (public_repo scope) to open a pull request on your profile repository. Nothing changes on main until you approve it.",
        steps: [
          `Ensure github.com/${username}/${username} exists`,
          "Create branch gitfaces/update-readme",
          "Commit README.md to that branch",
          "Open pull request titled \"Update profile README with GitFaces\"",
        ],
      },
      { status: 401 },
    );
  }

  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${username}/${username}`, {
      headers,
    });
    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        { error: "GitHub limit reached, try later." },
        { status: 429 },
      );
    }
    if (repoRes.status === 404) {
      return NextResponse.json(
        {
          error: `Profile repository ${username}/${username} does not exist yet. Create a public repo named "${username}" on GitHub first.`,
        },
        { status: 404 },
      );
    }
    const repoData = (await repoRes.json()) as { default_branch?: string };
    const defaultBranch = repoData.default_branch || "main";

    const refRes = await fetch(
      `https://api.github.com/repos/${username}/${username}/git/ref/heads/${defaultBranch}`,
      { headers },
    );
    const refData = (await refRes.json()) as { object?: { sha?: string } };
    const baseSha = refData.object?.sha;
    if (!baseSha) {
      return NextResponse.json(
        { error: "Could not read default branch reference." },
        { status: 502 },
      );
    }

    const branchName = `gitfaces/readme-${Date.now()}`;
    const branchResult=await fetch(`https://api.github.com/repos/${username}/${username}/git/refs`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ref: `refs/heads/${branchName}`,
        sha: baseSha,
      }),
    });

    if(!branchResult.ok)throw Error();
    const existingRes = await fetch(
      `https://api.github.com/repos/${username}/${username}/contents/README.md?ref=${defaultBranch}`,
      { headers },
    );
    const existingData = existingRes.ok
      ? ((await existingRes.json()) as { sha?: string })
      : {};

    const updateResult=await fetch(`https://api.github.com/repos/${username}/${username}/contents/README.md`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: "Update profile README with GitFaces",
        content: Buffer.from(markdown, "utf8").toString("base64"),
        branch: branchName,
        ...(existingData.sha ? { sha: existingData.sha } : {}),
      }),
    });

    if(!updateResult.ok)throw Error();
    const prRes = await fetch(`https://api.github.com/repos/${username}/${username}/pulls`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: "Update profile README with GitFaces",
        body: "This pull request updates your GitHub profile `README.md`. Review the diff and merge whenever you're ready. Nothing changed on your default branch.",
        head: branchName,
        base: defaultBranch,
      }),
    });
    if(!prRes.ok)throw Error();
    const prData = (await prRes.json()) as { html_url?: string; number?: number };

    return NextResponse.json({
      status: "pr_created",
      prUrl: prData.html_url,
      prNumber: prData.number,
      branch: branchName,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to open pull request on GitHub." },
      { status: 502 },
    );
  }
}
