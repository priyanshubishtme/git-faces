import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingHero } from "@/components/LandingHero";
import { PORTFOLIO_SKINS, README_SKINS } from "@/lib/skin-catalog";

const PROMISES = [
  {
    num: "01",
    title: "No sign-in to preview",
    body: "Enter any public GitHub username to see live repositories, languages, stars, and contributions.",
  },
  {
    num: "02",
    title: "Real numbers everywhere",
    body: "Every README skin and portfolio pulls your actual data — never fake placeholder stats.",
  },
  {
    num: "03",
    title: "Safe pull request publish",
    body: "We open a pull request on your profile repository. Nothing changes on main until you approve it.",
  },
];

export default function HomePage() {
  const showcaseReadmes = README_SKINS.slice(0, 6);
  const showcasePortfolios = PORTFOLIO_SKINS.slice(0, 4);

  return (
    <div>
      {/* Pinned scroll-scrubbed Git-themed 3D Hero */}
      <LandingHero />

      {/* Social proof strip */}
      <section className="border-y border-[var(--hairline)] bg-[#FBF6EC]/70">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2" aria-hidden="true">
              {["K", "M", "S", "E", "A"].map((initial, i) => (
                <span
                  key={initial}
                  className="inline-flex w-8 h-8 rounded-[3px] border border-[var(--bg-cream)] items-center justify-center font-mono text-[11px] font-medium text-white"
                  style={{
                    backgroundColor: ["#C4572B", "#2F8F4E", "#0A0A0A", "#0E9AA7", "#5A6577"][i],
                  }}
                >
                  {initial}
                </span>
              ))}
            </div>
            <div>
              <p className="text-[15px] font-medium text-[var(--ink)]">
                38 developers share their templates
              </p>
              <p className="text-[13px] text-[var(--ink-mute)]">
                Original creator credit is preserved on every community skin.
              </p>
            </div>
          </div>

          <Link
            href="/community"
            className="btn-secondary !py-2 !px-4 text-[13px] shrink-0"
          >
            Browse the marketplace <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Start from a design people actually ship */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="grid gap-4 max-w-[640px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge">72 READMEs</span>
              <span className="badge">24 Portfolios</span>
            </div>
            <h2 className="text-[32px] sm:text-[44px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink)]">
              Start from a design people actually ship
            </h2>
            <p className="text-[16px] text-[var(--ink-soft)] max-w-[46ch]">
              Pick a look, swap color palettes, and preview your real GitHub data before publishing a single line.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/templates" className="btn-primary">
              Browse templates <ArrowRight className="w-4 h-4 btn-arrow" />
            </Link>
            <Link href="/portfolio" className="btn-secondary">
              Explore portfolios
            </Link>
          </div>
        </div>

        {/* Horizontally scrolling template thumbnail strip */}
        <div className="flex gap-4 overflow-x-auto pb-4 thin-scroll snap-x">
          {showcaseReadmes.map((skin) => (
            <Link
              key={skin.slug}
              href={`/templates?skin=${skin.slug}`}
              className="group snap-start shrink-0 w-[320px] sm:w-[360px] hairline-card overflow-hidden hover:border-[var(--ink)] transition-colors"
            >
              <div className="aspect-[820/300] bg-[#141414] overflow-hidden border-b border-[var(--hairline)]">
                <img
                  src={`/api/skin/${skin.slug}/priyanshubishtme.svg?palette=${skin.previewTheme}&accent=copper&mode=sample`}
                  alt={`${skin.name} README template preview`}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  loading="lazy"
                />
              </div>
              <div className="p-4 grid gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium text-[var(--ink)]">
                    {skin.name}
                  </span>
                  <span className={`badge ${skin.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                    {skin.tier}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--ink-mute)] line-clamp-1">
                  {skin.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skin.animated && <span className="badge">Animated</span>}
                  {skin.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="badge">{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Portfolio peek + 3 calm promises */}
      <section className="border-t border-[var(--hairline)] mx-auto max-w-[1440px] px-5 sm:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {PROMISES.map((p) => (
            <div key={p.num} className="border-t border-[var(--ink)]/20 pt-5 grid gap-2">
              <span className="micro-label text-[var(--accent)]">{p.num}</span>
              <h3 className="text-[19px] font-medium text-[var(--ink)]">{p.title}</h3>
              <p className="text-[15px] text-[var(--ink-soft)] max-w-[36ch]">{p.body}</p>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="micro-label text-[var(--ink-mute)] mb-2">Portfolio systems</p>
            <h2 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.02em]">
              One profile, live as a website
            </h2>
          </div>
          <Link href="/portfolio" className="text-[14px] font-medium hover:text-[var(--accent)] inline-flex items-center gap-1">
            All portfolios <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {showcasePortfolios.map((tpl) => (
            <Link
              key={tpl.slug}
              href={`/portfolio/template/${tpl.slug}`}
              className="group hairline-card overflow-hidden hover:border-[var(--ink)] transition-colors"
            >
              <div
                className="aspect-[16/10] p-5 flex flex-col justify-between border-b border-[var(--hairline)] transition-transform duration-200 group-hover:scale-[1.02]"
                style={{ backgroundColor: tpl.bgHex, color: tpl.fgHex }}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-75">
                  {tpl.style}
                </span>
                <div>
                  <div className="w-8 h-[2px] mb-2" style={{ backgroundColor: tpl.accentHex }} />
                  <p className="text-[18px] font-semibold leading-tight">{tpl.name}</p>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <span className="text-[12px] text-[var(--ink-mute)]">
                  Original by @{tpl.author.handle}
                </span>
                <span className={`badge ${tpl.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                  {tpl.tier}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Highlight bento inspired by Video Project 3 */}
        <div className="grid md:grid-cols-3 gap-4 mt-16">
          <Link
            href="/tools/github-wrapped"
            className="hairline-card p-6 grid gap-3 hover:border-[var(--ink)] transition-colors"
          >
            <span className="micro-label text-[var(--accent)]">Living portrait</span>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em]">
              Your GitHub year, told as a story.
            </h3>
            <p className="text-[14px] text-[var(--ink-soft)]">
              Streaks, top languages, and signature builds rendered straight from public data.
            </p>
          </Link>

          <Link
            href="/pricing"
            className="bg-[#0A0A0A] text-[#FBF6EC] p-6 rounded-[4px] border border-[#0A0A0A] flex flex-col justify-between gap-3 hover:opacity-95 transition-opacity"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4AD66D]">
              One-time export
            </span>
            <div>
              <p className="text-[44px] font-semibold tracking-[-0.04em] leading-none">$1.99</p>
              <p className="text-[14px] text-white/75 mt-2">
                to export any Pro README or portfolio template — no subscription needed.
              </p>
            </div>
          </Link>

          <Link
            href="/community"
            className="hairline-card p-6 grid gap-3 hover:border-[var(--ink)] transition-colors"
          >
            <span className="micro-label text-[var(--git-add)]">Community & marketplace</span>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em]">
              Templates built by developers, credited fairly.
            </h3>
            <p className="text-[14px] text-[var(--ink-soft)]">
              Start from community skins or remix your own version with creator credit preserved.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
