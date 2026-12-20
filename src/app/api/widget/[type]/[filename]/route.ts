import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile } from "@/lib/github";
import { buildSampleProfile } from "@/lib/sample-profile";
import { renderWidgetSvg, type WidgetType } from "@/lib/svg-widgets";
import type { AccentId, PaletteId } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

import {cards} from "@/lib/chart-cards"
import {statsThemes} from "@/lib/stats-themes"

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ type: string; filename: string }> },
) {
  const { type, filename } = await context.params;
  const theme=request.nextUrl.searchParams.get("theme")||undefined
  const repo=request.nextUrl.searchParams.get("repo")||undefined
  if(!Object.hasOwn(cards,type)||!/^[-a-z0-9]{1,39}\.svg$/i.test(filename)||(theme&&!Object.hasOwn(statsThemes,theme))){
    return NextResponse.json({error:"Invalid card, username or theme"},{status:400})
  }
  const widgetType=type as WidgetType
  const username = sanitizeUsername(filename.replace(/\.svg$/i, ""));
  const palette = (request.nextUrl.searchParams.get("palette") || "dark") as PaletteId;
  const accent = (request.nextUrl.searchParams.get("accent") || "copper") as AccentId;
  const text = request.nextUrl.searchParams.get("text")?.slice(0,100) || undefined;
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

  if(type==="pin"&&repo&&!profile.repos.some(r=>r.name===repo))return NextResponse.json({error:"Repository unavailable"},{status:404})
  const svg = renderWidgetSvg(widgetType, profile, { palette, accent, text, theme, repo });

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
