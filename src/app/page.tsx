import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LandingHero } from "@/components/LandingHero";
import { PortfolioMiniPreview } from "@/components/PortfolioMiniPreview";
import { PORTFOLIO_SKINS, README_SKINS } from "@/lib/skin-catalog";

const OUTPUTS = [
  {
    index: "01",
    label: "Profile README",
    title: "Turn github.com/you into an art-directed showcase.",
    body: "17 GitHub-safe SVG skins powered by your live repositories, streaks, and languages. Zero JavaScript, pure craft — shipped via pull request.",
    href: "/templates",
    cta: "Browse 17 skins",
    visual: "/api/skin/signature-profile/octocat.svg?palette=dark&accent=copper&mode=sample",
  },
  {
    index: "02",
    label: "Portfolio Website",
    title: "One profile, exported as a fast static site.",
    body: "Choose an editorial, technical, or 3D layout. Tailor your tone and availability, then download an offline ZIP or preview live at /p/username.",
    href: "/portfolio",
    cta: "Explore portfolios",
    visual: "portfolio",
  },
  {
    index: "03",
    label: "Living Activity",
    title: "Compose every stat widget block by block.",
    body: "Mix dynamic rank cards, streaks, language bars, typing intros, heatmaps, tech-stack icons, and Mermaid diagrams inside the Custom Studio.",
    href: "/builder",
    cta: "Open Custom Studio",
    visual: "/api/widget/stats/octocat.svg?palette=dark&accent=copper&mode=sample",
  },
];

const WIDGET_SAMPLES = [
  { type: "stats", label: "Stats & Rank" },
  { type: "streak", label: "Streak Tracker" },
  { type: "languages", label: "Top Languages" },
  { type: "trophies", label: "Milestone Trophies" },
];

export default function HomePage() {
  const gallerySkins = README_SKINS.slice(0, 6);
  const featuredPortfolios = PORTFOLIO_SKINS.slice(0, 3);

  return (
    <div className="bg-[#F3F0E8] text-[#171914]">
      {/* 1. Immersive Full-Bleed 3D Developer Identity Hero */}
      <LandingHero />

      {/* 2. Asymmetric Editorial Index — The Three Outputs */}
      <section className="studio-grain border-b border-[rgba(23,25,20,0.12)]">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24 lg:py-32">
          <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8 items-end mb-16 pb-10 border-b border-[rgba(23,25,20,0.14)]">
            <span className="micro-label text-[#E36C42]">What GitFaces builds</span>
            <h2 className="font-display text-[36px] sm:text-[50px] font-medium leading-[1.02] tracking-[-0.035em] max-w-[18ch]">
              Three expressions from one public username.
            </h2>
          </div>

          <div className="divide-y divide-[rgba(23,25,20,0.14)]">
            {OUTPUTS.map((item) => (
              <article
                key={item.index}
                className="py-14 grid lg:grid-cols-[110px_1fr_1.05fr] gap-8 lg:gap-12 items-center"
              >
                <span className="font-display text-[44px] lg:text-[56px] font-light leading-none tracking-[-0.04em] text-[#E36C42] tabular-nums">
                  {item.index}
                </span>

                <div className="grid gap-4 max-w-[46ch]">
                  <span className="micro-label text-[#5D6056]">{item.label}</span>
                  <h3 className="font-display text-[28px] sm:text-[34px] font-medium leading-[1.08] tracking-[-0.025em]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-[#3D4037]">{item.body}</p>
                  <div className="pt-2">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[#171914] hover:text-[#E36C42] transition-colors group"
                    >
                      {item.cta}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>

                <div className="rounded-[3px] overflow-hidden border border-[rgba(23,25,20,0.16)] bg-[#171914]">
                  {item.visual === "portfolio" ? (
                    <div className="aspect-[16/10]">
                      <PortfolioMiniPreview skin={PORTFOLIO_SKINS[0]} username="octocat" />
                    </div>
                  ) : (
                    <div className="p-4 flex items-center justify-center bg-[#171914]">
                      <img
                        src={item.visual}
                        alt={item.label}
                        className="w-full h-auto rounded-[2px]"
                        loading="lazy"
                      />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Dark Exhibition Gallery — Flagship README Skins */}
      <section className="bg-[#171914] text-[#F3F0E8] studio-grid-dark">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24 lg:py-32">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <div className="grid gap-4 max-w-[600px]">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7FF62]">
                Exhibition · 17 README Skins
              </span>
              <h2 className="font-display text-[36px] sm:text-[50px] font-medium leading-[1.02] tracking-[-0.035em]">
                Engineered as pure SVG. Animated without scripts.
              </h2>
            </div>
            <Link href="/templates" className="btn-accent shrink-0">
              Browse all skins <ArrowRight className="w-4 h-4 btn-arrow" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallerySkins.map((skin, idx) => (
              <Link
                key={skin.slug}
                href={`/templates?skin=${skin.slug}`}
                className={`group dark-panel overflow-hidden hover:border-[#D7FF62] transition-colors flex flex-col ${
                  idx === 0 ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div
                  className={`${
                    idx === 0 ? "aspect-[820/260]" : "aspect-[820/300]"
                  } bg-[#0D100C] overflow-hidden border-b border-[#F3F0E8]/12`}
                >
                  <img
                    src={`/api/skin/${skin.slug}/octocat.svg?palette=${skin.previewTheme}&accent=copper&mode=sample`}
                    alt={`${skin.name} README skin`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-display text-[19px] font-medium tracking-[-0.01em] truncate">
                      {skin.name}
                    </p>
                    <p className="text-[13px] text-[#9A9C92] truncate mt-0.5">
                      {skin.description}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#D7FF62] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Modular Widgets Preview Strip — Warm Ivory */}
      <section className="border-b border-[rgba(23,25,20,0.12)]">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="grid gap-3 max-w-[540px]">
              <span className="micro-label text-[#78966D]">Custom Studio · 14 blocks</span>
              <h2 className="font-display text-[34px] sm:text-[44px] font-medium leading-[1.05] tracking-[-0.03em]">
                Assemble your own README with modular widgets.
              </h2>
            </div>
            <Link href="/builder" className="btn-primary shrink-0">
              Launch Studio <ArrowRight className="w-4 h-4 btn-arrow" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WIDGET_SAMPLES.map((w) => (
              <Link
                key={w.type}
                href="/builder"
                className="group hairline-card overflow-hidden hover:border-[#171914] transition-colors"
              >
                <div className="bg-[#171914] p-3 aspect-[495/195] flex items-center justify-center">
                  <img
                    src={`/api/widget/${w.type}/octocat.svg?palette=dark&accent=copper&mode=sample`}
                    alt={w.label}
                    className="w-full h-auto"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#3D4037]">
                    {w.label}
                  </span>
                  <span className="text-[11px] font-mono text-[#E36C42]">+ Add</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Portfolio Systems — Real Miniature Sites */}
      <section className="mx-auto max-w-[1380px] px-6 lg:px-10 py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="grid gap-3 max-w-[540px]">
            <span className="micro-label text-[#E36C42]">Portfolio Systems</span>
            <h2 className="font-display text-[34px] sm:text-[44px] font-medium leading-[1.05] tracking-[-0.03em]">
              Websites built straight from your commit graph.
            </h2>
          </div>
          <Link href="/portfolio" className="btn-secondary shrink-0">
            All portfolios <ArrowRight className="w-4 h-4 btn-arrow" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {featuredPortfolios.map((tpl) => (
            <Link
              key={tpl.slug}
              href={`/portfolio/template/${tpl.slug}`}
              className="group hairline-card overflow-hidden hover:border-[#171914] transition-colors flex flex-col"
            >
              <div className="aspect-[16/12] overflow-hidden border-b border-[rgba(23,25,20,0.12)] transition-transform duration-300 group-hover:scale-[1.015]">
                <PortfolioMiniPreview skin={tpl} />
              </div>
              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-[18px] font-medium">{tpl.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#5D6056]">
                    {tpl.style} · {tpl.tier}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#171914] group-hover:text-[#E36C42]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Monumental Closing CTA */}
      <section className="mx-auto max-w-[1380px] px-6 lg:px-10 pt-4 pb-8">
        <div className="bg-[#E36C42] text-[#171914] rounded-[3px] p-10 sm:p-16 grid lg:grid-cols-[1.4fr_auto] gap-8 items-end">
          <div className="grid gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              No sign-in to preview · Safe PR publishing
            </span>
            <h2 className="font-display text-[38px] sm:text-[58px] font-medium leading-[0.98] tracking-[-0.04em] max-w-[14ch]">
              Give your GitHub a real identity.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 bg-[#171914] text-[#F3F0E8] font-mono text-[12px] uppercase tracking-[0.06em] px-6 py-3.5 rounded-[2px] hover:bg-[#D7FF62] hover:text-[#171914] transition-colors"
            >
              Build my face <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
