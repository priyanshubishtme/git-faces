import Link from "next/link";
import { getGithubProfile } from "@/lib/github";
import { rewriteCopyByToneAndGoal } from "@/lib/portfolio-generator";
import { getPortfolioSkin } from "@/lib/skin-catalog";
import type { Goal, Tone } from "@/lib/types";

export default async function LivePortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ template?: string; tone?: string; goal?: string }>;
}) {
  const { username } = await params;
  const sp = await searchParams;
  const profile = await getGithubProfile(username, { allowSampleFallback: true });
  const skin = getPortfolioSkin(sp.template || "kinetic-editorial")!;
  const tone = (["premium", "technical", "minimal", "playful", "founder"].includes(sp.tone || "")
    ? sp.tone
    : "premium") as Tone;
  const goal = (["get-hired", "win-clients", "open-source"].includes(sp.goal || "")
    ? sp.goal
    : "get-hired") as Goal;

  const copy = rewriteCopyByToneAndGoal(profile, tone, goal);

  return (
    <div
      className="min-h-screen pt-20 pb-20"
      style={{ backgroundColor: skin.bgHex, color: skin.fgHex }}
    >
      <div className="mx-auto max-w-[980px] px-5 sm:px-8 py-12">
        <div className="flex items-center justify-between pb-5 border-b border-current/15 font-mono text-[11px] uppercase tracking-[0.08em] opacity-75">
          <span>@{profile.login}</span>
          <span>{skin.name}</span>
        </div>

        <header className="py-16 grid gap-5">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.1em]"
            style={{ color: skin.accentHex }}
          >
            {profile.location || "Developer Portfolio"}
          </span>
          <h1 className="text-[36px] sm:text-[56px] font-semibold leading-[1.04] tracking-[-0.03em] max-w-[18ch]">
            {copy.headline}
          </h1>
          <p className="text-[17px] opacity-80 max-w-[54ch] leading-[1.55]">
            {copy.intro}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`https://github.com/${profile.login}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-[3px] text-[14px] font-medium"
              style={{ backgroundColor: skin.fgHex, color: skin.bgHex }}
            >
              {copy.ctaLabel} →
            </a>
            <Link
              href={`/portfolio/builder?u=${encodeURIComponent(profile.login)}&template=${skin.slug}`}
              className="px-5 py-2.5 rounded-[3px] text-[14px] border border-current/30 hover:border-current"
            >
              Customize
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-8 border-y border-current/15">
          <div>
            <p className="text-[30px] font-semibold">{profile.publicRepos}</p>
            <p className="font-mono text-[11px] uppercase opacity-65">Repositories</p>
          </div>
          <div>
            <p className="text-[30px] font-semibold">{profile.totalStars}</p>
            <p className="font-mono text-[11px] uppercase opacity-65">Stars earned</p>
          </div>
          <div>
            <p className="text-[30px] font-semibold">{profile.contributions.total}</p>
            <p className="font-mono text-[11px] uppercase opacity-65">Contributions</p>
          </div>
          <div>
            <p className="text-[30px] font-semibold">{profile.contributions.bestStreak}d</p>
            <p className="font-mono text-[11px] uppercase opacity-65">Best streak</p>
          </div>
        </section>

        <section className="py-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65 mb-5">
            Selected work
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {profile.repos.slice(0, 6).map((r) => (
              <a
                key={r.name}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="p-5 border border-current/15 rounded-[4px] hover:border-current transition-colors grid gap-2"
              >
                <div className="flex justify-between gap-2">
                  <span className="text-[16px] font-semibold">{r.name}</span>
                  <span className="font-mono text-[12px] opacity-75">★ {r.stars}</span>
                </div>
                <p className="text-[14px] opacity-75">
                  {r.description || "A project in progress."}
                </p>
                <div className="flex justify-between font-mono text-[11px] opacity-65 pt-2">
                  <span>{r.language || "Code"}</span>
                  <span>{r.forks} forks</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <footer className="pt-8 border-t border-current/15 flex flex-wrap justify-between gap-3 font-mono text-[11px] opacity-65">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Built with GitFaces · Original by @{skin.author.handle}</span>
        </footer>
      </div>
    </div>
  );
}
