import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PortfolioMiniPreview } from "@/components/PortfolioMiniPreview";
import { PORTFOLIO_SKINS } from "@/lib/skin-catalog";

const STEPS = [
  {
    num: "01",
    title: "Pick a portfolio design system",
    body: "Choose from Editorial, Recruiter, Technical, Creative, 3D, or Product layouts. Every design renders real repos and language bars.",
    skinIndex: 0,
  },
  {
    num: "02",
    title: "Set your goal and writing tone",
    body: "Tell the wizard if you want to get hired, win clients, or highlight open source. Switch between Premium, Technical, Minimal, Playful, or Founder copy.",
    skinIndex: 1,
  },
  {
    num: "03",
    title: "Customize sections & export",
    body: "Override your headline, bio, or availability badge. Download a complete offline static ZIP (index.html + profile.json) or preview live at /p/<username>.",
    skinIndex: 2,
  },
];

export default function PortfolioTutorialPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-6 lg:px-10 pt-28 pb-24 grid gap-14">
      <div className="grid gap-4 border-b border-[var(--hairline)] pb-10">
        <span className="micro-label text-[var(--accent)]">Visual Guide · Portfolio</span>
        <h1 className="text-[36px] sm:text-[48px] font-medium tracking-[-0.03em] leading-[1.05]">
          Turn your GitHub into a live portfolio
        </h1>
        <p className="text-[17px] text-[var(--ink-soft)] max-w-[56ch] leading-[1.55]">
          No boilerplate or layout wrestling. Pick a system, personalize your message, and export a fast static site.
        </p>
      </div>

      <div className="grid gap-10">
        {STEPS.map((s) => {
          const skin = PORTFOLIO_SKINS[s.skinIndex] ?? PORTFOLIO_SKINS[0];
          return (
            <article
              key={s.num}
              className="hairline-card p-6 sm:p-8 grid md:grid-cols-[1fr_1.1fr] gap-8 items-center"
            >
              <div className="grid gap-3">
                <span className="font-mono text-[12px] text-[var(--accent)]">{s.num}</span>
                <h2 className="text-[24px] font-medium tracking-[-0.02em]">{s.title}</h2>
                <p className="text-[15px] text-[var(--ink-soft)] leading-[1.6]">{s.body}</p>
              </div>
              <div className="aspect-[16/11] rounded-[6px] border border-[var(--hairline)] overflow-hidden">
                <PortfolioMiniPreview skin={skin} />
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 pt-4">
        <Link href="/portfolio" className="btn-primary">
          Browse portfolios <ArrowRight className="w-4 h-4 btn-arrow" />
        </Link>
        <Link href="/portfolio/builder" className="btn-secondary">
          Open builder wizard
        </Link>
      </div>
    </div>
  );
}
