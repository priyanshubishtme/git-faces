import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Enter your public GitHub username",
    body: "GitFaces reads your repositories, top languages, stars, and 12-month contribution graph directly from GitHub's public API. No sign-in required.",
    img: "/api/skin/recruiter-ready/priyanshubishtme.svg?palette=warm&accent=copper",
    alt: "Example recruiter-ready README card",
  },
  {
    num: "02",
    title: "Pick a skin or assemble custom blocks",
    body: "Start from a free SVG design in Templates, or open Custom Studio to mix stats, streaks, language bars, typing headers, tech stack icons, and diagrams.",
    img: "/api/widget/stats/priyanshubishtme.svg?palette=dark&accent=copper",
    alt: "Example dynamic GitHub stats SVG widget",
  },
  {
    num: "03",
    title: "Inspect Preview & Markdown Code",
    body: "GitHub strips scripts from README files, so every animated block renders as a clean self-contained SVG image. Toggle Code anytime to verify what gets saved.",
    img: "/api/widget/streak/priyanshubishtme.svg?palette=dark&accent=copper",
    alt: "Example GitHub streak SVG widget",
  },
  {
    num: "04",
    title: "Upload your profile on GitHub",
    body: "Choose Export README. Keep daily updates on and extract the ZIP. Include README.md, gitfaces and the hidden .github folder in your profile repository. Review before merging. GitHub Actions needs write access to update the files.",
    img: "/api/skin/pixel-studio/priyanshubishtme.svg?palette=dark&accent=copper",
    alt: "Example Pixel Studio animated room README card",
  },
];

export default function ReadmeTutorialPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-6 lg:px-10 pt-28 pb-24 grid gap-14">
      <div className="grid gap-4 border-b border-[var(--hairline)] pb-10">
        <span className="micro-label text-[var(--accent)]">Visual Guide · README</span>
        <h1 className="text-[36px] sm:text-[48px] font-medium tracking-[-0.03em] leading-[1.05]">
          How to build a great GitHub README
        </h1>
        <p className="text-[17px] text-[var(--ink-soft)] max-w-[56ch] leading-[1.55]">
          Four calm steps from a blank profile to a crisp, data-backed README rendered with GitHub-safe SVGs.
        </p>
      </div>

      <div className="grid gap-10">
        {STEPS.map((s) => (
          <article
            key={s.num}
            className="hairline-card p-6 sm:p-8 grid md:grid-cols-[1fr_1.15fr] gap-8 items-center"
          >
            <div className="grid gap-3">
              <span className="font-mono text-[12px] text-[var(--accent)]">{s.num}</span>
              <h2 className="text-[24px] font-medium tracking-[-0.02em]">{s.title}</h2>
              <p className="text-[15px] text-[var(--ink-soft)] leading-[1.6]">{s.body}</p>
            </div>
            <div className="rounded-[6px] border border-[var(--hairline)] bg-[#0B0F14] overflow-hidden p-2">
              <img src={s.img} alt={s.alt} className="w-full h-auto rounded-[4px]" loading="lazy" />
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-4">
        <Link href="/templates" className="btn-primary">
          Browse README templates <ArrowRight className="w-4 h-4 btn-arrow" />
        </Link>
        <Link href="/builder" className="btn-secondary">
          Open Custom Studio
        </Link>
      </div>
    </div>
  );
}
