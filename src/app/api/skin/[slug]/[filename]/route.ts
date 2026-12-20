import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile } from "@/lib/github";
import { buildSampleProfile } from "@/lib/sample-profile";
import { renderReadmeSkinSvg } from "@/lib/svg-skins";
import type { AccentId, PaletteId } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string; filename: string }> },
) {
  const { slug, filename } = await context.params;
  const rawUser = filename.replace(/\.svg$/i, "");
  const username = sanitizeUsername(rawUser) || "priyanshubishtme";
  const palette = (request.nextUrl.searchParams.get("palette") || "dark") as PaletteId;
  const accent = (request.nextUrl.searchParams.get("accent") || "copper") as AccentId;
  const mode = request.nextUrl.searchParams.get("mode");

  let profile;
  if (mode === "sample") {
    profile = buildSampleProfile(username);
  } else {
    try {
      profile = await getGithubProfile(username, { allowSampleFallback: true });
    } catch {
      profile = buildSampleProfile(username);
    }
  }

  const svg = renderReadmeSkinSvg(slug, profile, palette, accent);

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
