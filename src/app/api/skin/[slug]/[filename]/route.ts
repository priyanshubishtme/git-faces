import {stillSvg} from "@/lib/still"
import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile, GithubApiError } from "@/lib/web-profile";
import { renderReadmeSkinSvg } from "@/lib/svg-skins";
import type { AccentId, PaletteId } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string; filename: string }> },
) {
  const { slug, filename } = await context.params;
  const rawUser = filename.replace(/\.svg$/i, "");
  const username = sanitizeUsername(rawUser);
  if(!username)return NextResponse.json({error:"Enter a GitHub username."},{status:400});
  const palette = (request.nextUrl.searchParams.get("palette") || "dark") as PaletteId;
  const accent = (request.nextUrl.searchParams.get("accent") || "copper") as AccentId;

  let profile;
  {
    try {
      profile = await getGithubProfile(username);
    } catch (err) {
      if (err instanceof GithubApiError) {
        return NextResponse.json(
          { error: err.message, code: err.code },
          { status: err.status, headers: { "Cache-Control": "no-store" } },
        );
      }
      return NextResponse.json({error:"Profile unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
    }
  }

  const svg = renderReadmeSkinSvg(slug, profile, palette, accent);
  return new NextResponse(request.nextUrl.searchParams.get("still")==="1" ? stillSvg(svg) : svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
