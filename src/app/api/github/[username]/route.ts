import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile, GithubApiError } from "@/lib/web-profile";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> },
) {
  const { username } = await context.params;
  try {
    const profile=await getGithubProfile(username)
    return NextResponse.json(profile, {
      headers: {
        "Cache-Control": "public, max-age=120, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    if (err instanceof GithubApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: "Unexpected error while loading GitHub profile.", code: "UPSTREAM" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
