import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

const STEPS = [
  { num: "01", title: "Enter your GitHub username", body: "Type your public handle on the README builder. No sign-in is needed to preview." },
  { num: "02", title: "Pick a skin and palette", body: "Compare animated and minimal layouts with your real repos, stars, and language stats." },
  { num: "03", title: "Review Markdown & SVG", body: "Toggle Preview / Code to inspect the exact README.md file that will be created." },
  { num: "04", title: "Publish safely via Pull Request", body: "Click Publish to GitHub to open a PR on username/username. Nothing changes until you merge it." },
];

export default function ReadmeTutorialPage() {
  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 pt-24 pb-20 grid gap-10">
      <div className="grid gap-3 border-b border-[var(--hairline)] pb-8">
        <span className="micro-label text-[var(--accent)]">Guide · 2 min</span>
        <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06]">
          README tutorial
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)] max-w-[52ch]">
          Go from a blank GitHub profile to a live, data-backed README in four calm steps.
        </p>
      </div>

      <div className="aspect-video bg-[#171715] text-[#FBF6EC] rounded-[4px] border border-[var(--ink)] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <span className="w-12 h-12 rounded-[3px] border border-white/30 flex items-center justify-center">
          <Play className="w-5 h-5" />
        </span>
        <p className="font-mono text-[12px] uppercase tracking-[0.08em]">
          2-minute walkthrough video placeholder
        </p>
        <p className="text-[13px] text-white/65 max-w-[40ch]">
          Embed your Loom, YouTube, or hosted MP4 tutorial right here when ready.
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

      <div>
        <Link href="/templates" className="btn-primary">
          Open README builder <ArrowRight className="w-4 h-4 btn-arrow" />
        </Link>
      </div>
    </div>
  );
}
