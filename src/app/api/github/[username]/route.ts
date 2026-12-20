import { NextRequest, NextResponse } from "next/server";
import { getGithubProfile, GithubApiError } from "@/lib/github";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> },
) {
  const { username } = await context.params;
  const allowFallback = request.nextUrl.searchParams.get("fallback") === "1";

  try {
    const profile = await getGithubProfile(username, {
      allowSampleFallback: allowFallback,
    });
    return NextResponse.json(profile, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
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
      { error: "Unexpected error while loading GitHub profile.", code: "UPSTREAM" },
      { status: 500 },
    );
  }
}
