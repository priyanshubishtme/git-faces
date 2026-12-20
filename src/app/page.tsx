import Link from "next/link";
import { ArrowRight, Check, GitPullRequest, Layers, Sparkles, UserCheck } from "lucide-react";
import { LandingHero } from "@/components/LandingHero";
import { PortfolioMiniPreview } from "@/components/PortfolioMiniPreview";
import { PORTFOLIO_SKINS, README_SKINS } from "@/lib/skin-catalog";

const HOW_IT_WORKS = [
  {
    num: "01",
    icon: UserCheck,
    title: "Type a username",
    body: "GitFaces reads your public repos, languages, stars, and contributions. Nothing to install, no sign-in to preview.",
    preview: (
      <div className="border border-[var(--hairline)] bg-white rounded-[4px] p-3.5 grid gap-2 text-[12px]">
        <div className="flex items-center justify-between">
          <span className="font-semibold">The Octocat</span>
          <span className="badge badge-free">Live</span>
        </div>
        <div className="grid gap-1 font-mono text-[11px] text-[var(--ink-mute)]">
          <div className="flex justify-between"><span>Repositories</span><span className="text-[var(--ink)]">8 public</span></div>
          <div className="flex justify-between"><span>Stars</span><span className="text-[var(--ink)]">23k</span></div>
          <div className="flex justify-between"><span>Activity</span><span className="text-[var(--git-add)]">Synced</span></div>
        </div>
      </div>
    ),
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Pick a template",
    body: "Every README skin and portfolio renders with your real numbers. Switch themes or accent colors in one click.",
    preview: (
      <div className="border border-[var(--hairline)] bg-white rounded-[4px] p-3.5 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase text-[var(--ink-mute)]">Best match</p>
          <p className="text-[28px] font-semibold leading-none text-[var(--git-add)] mt-1">88%</p>
          <p className="text-[11px] text-[var(--ink-soft)] mt-1">Signature profile</p>
        </div>
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="22" fill="none" stroke="#E4DBD2" strokeWidth="5" />
          <circle
            cx="28"
            cy="28"
            r="22"
            fill="none"
            stroke="#2F8F4E"
            strokeWidth="5"
            strokeDasharray="122 138"
            strokeLinecap="round"
            transform="rotate(-90 28 28)"
          />
        </svg>
      </div>
    ),
  },
  {
    num: "03",
    icon: Layers,
    title: "Customize blocks",
    body: "Use the Custom Studio to toggle stats, streaks, languages, tech-stack icons, typing intro, and diagrams.",
    preview: (
      <div className="border border-[var(--hairline)] bg-white rounded-[4px] p-3.5 grid gap-1.5 text-[11px] font-mono">
        {["Hero Banner Skin", "GitHub Stats & Rank", "Tech Stack Icons"].map((item) => (
          <div key={item} className="flex items-center justify-between py-1 border-b border-[var(--hairline)] last:border-0">
            <span>{item}</span>
            <Check className="w-3.5 h-3.5 text-[var(--git-add)]" />
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "04",
    icon: GitPullRequest,
    title: "Publish safely",
    body: "Open a pull request to update your profile README or export your portfolio as an offline static ZIP.",
    preview: (
      <div className="border border-[var(--hairline)] bg-[#141413] text-[#F5EFE3] rounded-[4px] p-3.5 grid gap-1.5 font-mono text-[11px]">
        <span className="text-[#4AD66D]">+ README.md updated</span>
        <span className="text-[#9A9389]">branch: gitfaces/update</span>
        <span className="text-[#C4572B] pt-1">Awaiting your merge →</span>
      </div>
    ),
  },
];

export default function HomePage() {
  const featuredReadmes = README_SKINS.slice(0, 6);
  const featuredPortfolios = PORTFOLIO_SKINS.slice(0, 4);

  return (
    <div>
      {/* 1. Rebuilt 2-column non-overlapping 3D Git Hero */}
      <LandingHero />

      {/* 2. Calm 4-step visual "How it works" */}
      <section className="border-t border-[var(--hairline)] bg-[#FBF6EC]/80">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24">
          <div className="grid gap-3 max-w-[580px] mb-14">
            <span className="micro-label text-[var(--accent)]">How it works</span>
            <h2 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.08]">
              From username to live in four steps.
            </h2>
            <p className="text-[16px] text-[var(--ink-soft)]">
              Preview everything without an account. Publish only when you like the result.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.num} className="hairline-card p-6 flex flex-col justify-between gap-6">
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] text-[var(--accent)]">{item.num}</span>
                    <item.icon className="w-4 h-4 text-[var(--ink-mute)]" />
                  </div>
                  <h3 className="text-[19px] font-medium text-[var(--ink)]">{item.title}</h3>
                  <p className="text-[14px] text-[var(--ink-soft)] leading-[1.55]">{item.body}</p>
                </div>
                {item.preview}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. README Templates — spacious 3-column grid */}
      <section className="border-t border-[var(--hairline)]">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="grid gap-3 max-w-[600px]">
              <div className="flex items-center gap-2">
                <span className="badge">17 README skins</span>
                <span className="badge">6 SVG widgets</span>
              </div>
              <h2 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.08]">
                Start from a design people actually ship
              </h2>
              <p className="text-[16px] text-[var(--ink-soft)]">
                Every skin renders as clean, GitHub-safe SVG with your live data and zero JavaScript.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/templates" className="btn-primary">
                Browse templates <ArrowRight className="w-4 h-4 btn-arrow" />
              </Link>
              <Link href="/builder" className="btn-secondary">
                Custom Studio
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredReadmes.map((skin) => (
              <Link
                key={skin.slug}
                href={`/templates?skin=${skin.slug}`}
                className="group hairline-card overflow-hidden hover:border-[var(--ink)] transition-colors flex flex-col"
              >
                <div className="aspect-[820/300] bg-[#0B0F14] overflow-hidden border-b border-[var(--hairline)]">
                  <img
                    src={`/api/skin/${skin.slug}/octocat.svg?palette=${skin.previewTheme}&accent=copper&mode=sample`}
                    alt={`${skin.name} README preview`}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-medium text-[var(--ink)]">{skin.name}</span>
                      <span className={`badge ${skin.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                        {skin.tier}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--ink-mute)] leading-[1.45]">
                      {skin.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--hairline)]">
                    <div className="flex gap-1.5">
                      {skin.animated && <span className="badge">Animated</span>}
                      <span className="badge">{skin.tags[0]}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-soft)] group-hover:text-[var(--accent)]">
                      Preview →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Portfolio Websites — REAL miniature site previews */}
      <section className="border-t border-[var(--hairline)] bg-[#FBF6EC]/70">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="grid gap-3 max-w-[580px]">
              <span className="micro-label text-[var(--accent)]">Portfolio Systems</span>
              <h2 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.08]">
                One profile, live as a website
              </h2>
              <p className="text-[16px] text-[var(--ink-soft)]">
                Each portfolio pulls your real repositories and stats, and exports as an offline static ZIP.
              </p>
            </div>
            <Link href="/portfolio" className="btn-secondary shrink-0">
              All portfolios <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredPortfolios.map((tpl) => (
              <Link
                key={tpl.slug}
                href={`/portfolio/template/${tpl.slug}`}
                className="group hairline-card overflow-hidden hover:border-[var(--ink)] transition-colors flex flex-col"
              >
                <div className="aspect-[16/13] border-b border-[var(--hairline)] overflow-hidden transition-transform duration-200 group-hover:scale-[1.02]">
                  <PortfolioMiniPreview skin={tpl} />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium truncate">{tpl.name}</p>
                    <p className="text-[11px] font-mono text-[var(--ink-mute)]">{tpl.style}</p>
                  </div>
                  <span className={`badge ${tpl.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                    {tpl.tier}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Simple calm CTA band */}
      <section className="mx-auto max-w-[1380px] px-6 lg:px-10 pt-24">
        <div className="bg-[#0A0A0A] text-[#FBF6EC] rounded-[6px] p-10 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="grid gap-3 max-w-[540px]">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#C4572B]">
              Free to preview · Safe PR publish
            </span>
            <h2 className="text-[30px] sm:text-[40px] font-medium tracking-[-0.03em] leading-[1.08]">
              Ready to give your GitHub a cleaner home?
            </h2>
            <p className="text-[15px] text-white/70">
              Start with a template or assemble your own README block by block in the Custom Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 bg-[#FBF6EC] text-[#0A0A0A] px-6 py-3 rounded-[4px] text-[14px] font-medium hover:opacity-90 transition-opacity"
            >
              Get started free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-[4px] text-[14px] font-medium hover:border-white transition-colors"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
