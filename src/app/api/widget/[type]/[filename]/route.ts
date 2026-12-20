import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile } from "@/lib/github";
import { buildSampleProfile } from "@/lib/sample-profile";
import { renderWidgetSvg, type WidgetType } from "@/lib/svg-widgets";
import type { AccentId, PaletteId } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

const ALLOWED: Set<WidgetType> = new Set([
  "stats","snake","pulse","spotlight",
  "streak",
  "languages",
  "typing",
  "heatmap",
  "trophies",
]);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ type: string; filename: string }> },
) {
  const { type, filename } = await context.params;
  const widgetType = (ALLOWED.has(type as WidgetType) ? type : "stats") as WidgetType;
  const username = sanitizeUsername(filename.replace(/\.svg$/i, "")) || "priyanshubishtme";
  const palette = (request.nextUrl.searchParams.get("palette") || "dark") as PaletteId;
  const accent = (request.nextUrl.searchParams.get("accent") || "copper") as AccentId;
  const text = request.nextUrl.searchParams.get("text") || undefined;
  const mode = request.nextUrl.searchParams.get("mode");

  let profile;
  if (mode === "sample") {
    profile = buildSampleProfile(username);
  } else {
    try {
      profile = await getGithubProfile(username);
    } catch {
      return NextResponse.json({error:"Profile unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
    }
  }

  const svg = renderWidgetSvg(widgetType, profile, { palette, accent, text });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
