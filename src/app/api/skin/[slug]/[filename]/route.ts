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
      profile = await getGithubProfile(username);
    } catch {
      return NextResponse.json({error:"Profile unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
    }
  }

  let svg = renderReadmeSkinSvg(slug, profile, palette, accent);
  if(request.nextUrl.searchParams.get("still")==="1"){
    svg=svg.replace(/<(?:animate(?:Transform|Motion)?|set)\b[^>]*\/>/gi,"")
      .replace(/<animate(?:Transform|Motion)?\b[^>]*>[\s\S]*?<\/animate(?:Transform|Motion)?>/gi,"")
      .replace("</svg>","<style>*{animation:none!important}</style></svg>")
  }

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
