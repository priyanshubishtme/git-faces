import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { z } from "zod";
import { getGithubProfile } from "@/lib/github";
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";
import { buildSampleProfile } from "@/lib/sample-profile";
import type { Goal, Tone } from "@/lib/types";

const ExportBodySchema = z.object({
  username: z.string().min(1).max(60),
  slug: z.string().min(1).max(60),
  tone: z.enum(["premium", "technical", "minimal", "playful", "founder"]).optional(),
  goal: z.enum(["get-hired", "win-clients", "open-source"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ExportBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid export parameters." },
        { status: 400 },
      );
    }

    const { username, slug, tone = "premium", goal = "get-hired" } = parsed.data;

    let profile;
    try {
      profile = await getGithubProfile(username, { allowSampleFallback: true });
    } catch {
      profile = buildSampleProfile(username);
    }

    const html = buildStaticPortfolioHtml({
      profile,
      slug,
      tone: tone as Tone,
      goal: goal as Goal,
    });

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
  } catch {
    return NextResponse.json(
      { error: "Could not build portfolio ZIP right now." },
      { status: 500 },
    );
  }
}
