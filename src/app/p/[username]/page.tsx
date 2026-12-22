import { notFound } from "next/navigation";
import Link from "next/link";
import { getGithubProfile, GithubApiError } from "@/lib/web-profile";
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";
import { getPortfolioSkin } from "@/lib/skin-catalog";
import type { Goal, Tone } from "@/lib/types";

export default async function LivePortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{
    template?: string;
    tone?: string;
    goal?: string;
  }>;
}) {
  const { username } = await params;
  const sp = await searchParams;
  const skin = getPortfolioSkin(sp.template || "kinetic-editorial");
  if (!skin) notFound();

  let profile;
  try {
    profile = await getGithubProfile(username);
  } catch (err) {
    if (
      err instanceof GithubApiError &&
      (err.code === "NOT_FOUND" || err.code === "INVALID_USERNAME")
    ) {
      notFound();
    }
    const isRateLimit =
      err instanceof GithubApiError && err.code === "RATE_LIMIT";
    return (
      <div className="wrap profileStart" role="alert">
        <div className="eyebrow">
          <span />
          {isRateLimit ? "GitHub limit reached" : "GitHub unavailable"}
        </div>
        <h1>
          {isRateLimit
            ? "GitHub limit reached, try later"
            : "Could not load this profile"}
        </h1>
        <p>
          {isRateLimit
            ? "GitHub temporarily limited public requests from this server. Please wait a few minutes and try again."
            : err instanceof GithubApiError
              ? err.message
              : "Could not reach GitHub right now. Please try again shortly."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            className="btn-primary"
            href={`/p/${encodeURIComponent(username)}?template=${skin.slug}`}
          >
            Try again
          </Link>
          <Link className="btn-secondary" href="/portfolio">
            Browse portfolios →
          </Link>
        </div>
      </div>
    );
  }
  const tone = (
    ["premium", "technical", "minimal", "playful", "founder"].includes(
      sp.tone || "",
    )
      ? sp.tone
      : "premium"
  ) as Tone;
  const goal = (
    ["get-hired", "win-clients", "open-source"].includes(sp.goal || "")
      ? sp.goal
      : "get-hired"
  ) as Goal;

  const html = buildStaticPortfolioHtml({
    profile,
    slug: skin.slug,
    tone,
    goal,
  });
  return (
    <>
      <div className="wrap py-3 flex justify-between gap-4 text-sm">
        <span>
          @{profile.login}
        </span>
        <Link
          href={`/portfolio/builder?u=${encodeURIComponent(profile.login)}&template=${skin.slug}`}
        >
          Customize ↗
        </Link>
      </div>
      <iframe
        title={skin.name + " portfolio"}
        className="w-full h-[calc(100dvh-128px)] border-none"
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={html}
      />
    </>
  );
}
