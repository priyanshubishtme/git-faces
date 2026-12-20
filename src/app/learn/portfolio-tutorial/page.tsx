import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  { num: "01", title: "Choose a portfolio system", body: "Filter by Editorial, Recruiter, Technical, Creative, 3D, or Product." },
  { num: "02", title: "Set your goal", body: "Pick Get hired, Win clients, or Show open source so headlines focus on the right outcome." },
  { num: "03", title: "Pick a writing tone", body: "Switch between Premium, Technical, Minimal, Playful, or Founder copy and review it live." },
  { num: "04", title: "Export ZIP or publish", body: "Download an offline static folder (index.html + profile.json) or publish at /p/<username>." },
];

export default function PortfolioTutorialPage() {
  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 pt-24 pb-20 grid gap-10">
      <div className="grid gap-3 border-b border-[var(--hairline)] pb-8">
        <span className="micro-label text-[var(--accent)]">Guide · Portfolio</span>
        <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06]">
          Portfolio tutorial
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)] max-w-[52ch]">
          Turn your public GitHub repositories into a clean static portfolio website without writing boilerplate.
        </p>
      </div>

      <ol className="grid gap-4">
        {STEPS.map((s) => (
          <li key={s.num} className="hairline-card p-5 flex gap-4 items-start">
            <span className="font-mono text-[12px] text-[var(--accent)] pt-0.5">{s.num}</span>
            <div className="grid gap-1">
              <h2 className="text-[18px] font-medium">{s.title}</h2>
              <p className="text-[14px] text-[var(--ink-soft)]">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-3">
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
