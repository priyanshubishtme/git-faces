import {requireAccount} from "@/lib/access"
import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { z } from "zod";
import { getGithubProfile, GithubApiError } from "@/lib/web-profile";
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";

const ExportBodySchema = z.object({
  font:z.enum(["original","serif","mono","sans"]).optional(),
  accentColor:z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  motion:z.boolean().optional(),
  displayName:z.string().max(90).optional(),
  buttonText:z.string().max(60).optional(),
  projectTitle:z.string().max(80).optional(),
  centered:z.boolean().optional(),
  hideArt:z.boolean().optional(),
  projectLayout:z.enum(["original","grid","rows","spotlight"]).optional(),
  descriptions:z.record(z.string().max(100),z.string().max(320)).optional(),
  contact:z.string().max(160).optional(),
  projects:z.array(z.string().max(100)).max(12).optional(),
  customHeadline: z.string().max(500).optional(),
  customIntro: z.string().max(5000).optional(),
  availability: z.string().max(500).optional(),
  showStats: z.boolean().optional(),
  showRepos: z.boolean().optional(),
  showLanguages: z.boolean().optional(),
  username: z.string().min(1).max(60),
  slug: z.string().min(1).max(60),
  tone: z
    .enum(["premium", "technical", "minimal", "playful", "founder"])
    .optional(),
  goal: z.enum(["get-hired", "win-clients", "open-source"]).optional(),
});

export async function POST(request: NextRequest) {
  const denial=await requireAccount(request)
  if(denial)return denial

  try {
    const body = await request.json();
    const parsed = ExportBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid export parameters." },
        { status: 400 },
      );
    }

    const { username, slug } = parsed.data;

    const profile = await getGithubProfile(username);
    const html = buildStaticPortfolioHtml({ ...parsed.data, profile });

    const zip = new JSZip();
    zip.file("index.html", html);
    zip.file("profile.json", JSON.stringify(profile, null, 2));
    zip.file(
      "README.md",
      `# ${profile.name} — Portfolio\n\nStatic portfolio generated with GitFaces (\`${slug}\`).\n\nOpen \`index.html\` directly in any browser or deploy this folder to Vercel, Netlify, or GitHub Pages.\n`,
    );

    const bytes = await zip.generateAsync({ type: "uint8array" });
    const safeName = profile.login.replace(/[^a-zA-Z0-9-]/g, "");

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${safeName}-portfolio.zip"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof GithubApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { error: "Could not build portfolio ZIP right now." },
      { status: 500 },
    );
  }
}
