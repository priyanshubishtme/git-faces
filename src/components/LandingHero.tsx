"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { buildSampleProfile } from "@/lib/sample-profile";
import type { ProfileData } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

const GitHeroScene = dynamic(
  () => import("./GitHeroScene").then((m) => m.GitHeroScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <span className="micro-label text-[var(--ink-mute)]">Loading preview…</span>
      </div>
    ),
  },
);

const HERO_STEPS = [
  {
    num: "01",
    label: "Fetch",
    word: "Fetch",
    heading: "Your public work, pulled in.",
    body: "Repos, languages, stars and a year of contributions read straight from GitHub. No sign-in to preview.",
  },
  {
    num: "02",
    label: "Branch",
    word: "Branch",
    heading: "A skin branches off.",
    body: "Pick a README design or portfolio system. It forks from your data without touching your repos.",
  },
  {
    num: "03",
    label: "Commit",
    word: "Commit",
    heading: "Every number, committed.",
    body: "Real stats populate every SVG card, chart, widget, and portfolio block automatically.",
  },
  {
    num: "04",
    label: "Pull request",
    word: "Review",
    heading: "Review before it ships.",
    body: "We open a pull request on your profile repo. Nothing changes on main until you approve it.",
  },
  {
    num: "05",
    label: "Merge",
    word: "Merge",
    heading: "Merged. Live.",
    body: "Your profile README updates on github.com and your portfolio goes live at one clean link.",
  },
];

export function LandingHero() {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<ProfileData>(() =>
    buildSampleProfile("priyanshubishtme"),
  );
  const [loadingUser, setLoadingUser] = useState(false);
  const [userHint, setUserHint] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const onScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      setProgress(Math.max(0, Math.min(1, -rect.top / total)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  const activeIdx = Math.min(HERO_STEPS.length - 1, Math.floor(progress * HERO_STEPS.length));
  const step = HERO_STEPS[activeIdx];

  function jumpToStep(idx: number) {
    if (reducedMotion) {
      setProgress(idx / Math.max(1, HERO_STEPS.length - 1));
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: el.offsetTop + (idx / HERO_STEPS.length + 0.04) * total,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const clean = sanitizeUsername(username);
    if (clean.length < 3) {
      setUserHint(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoadingUser(true);
      try {
        const res = await fetch(`/api/github/${encodeURIComponent(clean)}?fallback=0`);
        if (res.ok) {
          const data = (await res.json()) as ProfileData;
          setProfile(data);
          setUserHint(`Loaded @${data.login} · ${data.publicRepos} repos · ${data.totalStars} stars`);
        } else {
          setUserHint(null);
        }
      } catch {
        setUserHint(null);
      } finally {
        setLoadingUser(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [username]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(username);
    router.push(clean ? `/templates?u=${encodeURIComponent(clean)}` : "/templates");
  }

  return (
    <section
      ref={wrapperRef}
      className={reducedMotion ? "relative min-h-screen hero-bg" : "relative h-[360vh]"}
    >
      <div
        className={`${
          reducedMotion ? "relative min-h-screen py-24" : "sticky top-0 h-screen"
        } hero-bg overflow-hidden flex flex-col justify-between pt-[68px]`}
      >
        {/* Subtle giant editorial word tucked softly BEHIND everything */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-[-1vw] bottom-[-2.5vw] z-0 font-bold tracking-[-0.05em] leading-[0.8] text-[#0A0A0A]/[0.06]"
          style={{ fontSize: "clamp(120px, 22vw, 310px)" }}
        >
          {step.word}
        </div>

        {/* Strict 2-column layout: LEFT text NEVER overlaps RIGHT 3D stage */}
        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 lg:px-10 flex-1 grid lg:grid-cols-[410px_1fr] gap-8 lg:gap-12 items-center">
          {/* Left editorial column */}
          <div className="grid gap-6 py-8 lg:py-0">
            <div className="flex items-center gap-3">
              <span className="text-[38px] leading-none font-light tracking-[-0.03em] text-[var(--accent)] tabular-nums">
                {step.num}
              </span>
              <span className="text-[var(--ink-mute)] tracking-[0.2em] text-[12px] font-mono select-none">
                —— - - - -
              </span>
            </div>

            <div className="grid gap-3">
              <h1 className="text-[36px] sm:text-[44px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink)]">
                {step.heading}
              </h1>
              <p className="text-[15px] sm:text-[16px] leading-[1.55] text-[var(--ink-soft)] max-w-[38ch]">
                {step.body}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-2.5">
              <label htmlFor="hero-username" className="sr-only">
                GitHub username
              </label>
              <div className="flex items-stretch border border-[var(--ink)] rounded-[4px] overflow-hidden bg-white/92">
                <span className="inline-flex items-center pl-3.5 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">
                  @
                </span>
                <input
                  id="hero-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="github-username"
                  autoComplete="off"
                  className="flex-1 min-w-0 bg-transparent py-2.5 pr-2 font-mono text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[var(--ink)] text-white px-5 text-[13px] font-medium hover:bg-[#1E1B18] transition-colors shrink-0 cursor-pointer"
                >
                  Try now
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-[var(--ink-mute)]">
                  {loadingUser ? "Fetching public profile…" : userHint || "No sign-in needed to preview."}
                </span>
                <Link
                  href={
                    username
                      ? `/portfolio?u=${encodeURIComponent(sanitizeUsername(username))}`
                      : "/portfolio"
                  }
                  className="text-[var(--ink)] hover:text-[var(--accent)] inline-flex items-center gap-1 shrink-0"
                >
                  Build portfolio <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </form>

            {/* Step list */}
            <nav
              aria-label="Workflow steps"
              className="border-t border-[var(--hairline)] flex lg:grid overflow-x-auto thin-scroll"
            >
              {HERO_STEPS.map((s, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => jumpToStep(idx)}
                    className={`flex items-center gap-3 py-2.5 px-3 lg:px-0 border-b border-[var(--hairline)] text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? "text-[var(--ink)] font-semibold"
                        : "text-[var(--ink-mute)] hover:text-[var(--ink-soft)]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] ${
                        active ? "text-[var(--accent)]" : "text-[var(--ink-mute)]"
                      }`}
                    >
                      {s.num}
                    </span>
                    <span className="text-[14px]">{s.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right isolated 3D Git stage — strictly non-overlapping */}
          <div className="hidden lg:block relative w-full h-[580px] xl:h-[620px]">
            {!reducedMotion ? (
              <GitHeroScene progress={progress} profile={profile} />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4 max-w-[540px] w-full">
                  <div className="hairline-card p-5">
                    <p className="micro-label text-[var(--accent)]">01 / Profile</p>
                    <p className="text-[22px] font-semibold mt-2">{profile.name}</p>
                    <p className="font-mono text-[12px] text-[var(--ink-mute)] mt-1">
                      @{profile.login} · {profile.publicRepos} repos · {profile.totalStars} stars
                    </p>
                  </div>
                  <div className="rounded-[4px] bg-[#141413] text-[#F5EFE3] p-5">
                    <p className="micro-label text-[#4AD66D]">Pull request #1</p>
                    <p className="font-mono text-[12px] text-[#4AD66D] mt-2">
                      + &lt;img src=&quot;skin.svg&quot; /&gt;
                    </p>
                    <p className="font-mono text-[12px] text-[#9A9389] mt-1">
                      Nothing changes until you merge.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 lg:px-10 pb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="micro-label text-[var(--ink-mute)]">
              Scroll to walk through all 5 steps
            </span>
            <Link href="/builder" className="btn-secondary !py-2 !px-3.5 text-[13px]">
              Open Custom Studio
            </Link>
          </div>
          <Link href="/templates" className="btn-primary !py-2 !px-4 text-[13px]">
            Browse templates <ArrowRight className="w-3.5 h-3.5 btn-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
