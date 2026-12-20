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
      <div className="w-full h-full flex items-center justify-center opacity-50">
        <span className="micro-label text-[var(--ink-mute)]">Loading 3D studio…</span>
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
    body: "Repos, languages, stars and a year of contributions, read from GitHub's public API. No sign-in to preview.",
  },
  {
    num: "02",
    label: "Branch",
    word: "Branch",
    heading: "A skin branches off.",
    body: "Pick a template. It forks from your data without touching your repos.",
  },
  {
    num: "03",
    label: "Commit",
    word: "Commit",
    heading: "Every number, committed.",
    body: "The skin renders your real stats into a README, a portfolio and a living portrait.",
  },
  {
    num: "04",
    label: "Pull request",
    word: "Review",
    heading: "Review before it ships.",
    body: "We open a pull request on your profile repo. Nothing changes until you approve it.",
  },
  {
    num: "05",
    label: "Merge",
    word: "Merge",
    heading: "Merged. Live.",
    body: "Your README updates on github.com and your portfolio goes live at one link.",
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
      const raw = -rect.top / total;
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  const activeIdx = Math.min(
    HERO_STEPS.length - 1,
    Math.floor(progress * HERO_STEPS.length),
  );
  const step = HERO_STEPS[activeIdx];

  function jumpToStep(idx: number) {
    if (reducedMotion) {
      setProgress(idx / Math.max(1, HERO_STEPS.length - 1));
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const targetTop = el.offsetTop + (idx / HERO_STEPS.length + 0.04) * total;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }

  // Live personalize the 3D plates when typing a username (debounced)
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
    }, 650);
    return () => clearTimeout(timer);
  }, [username]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(username);
    if (clean) {
      router.push(`/templates?u=${encodeURIComponent(clean)}`);
    } else {
      router.push("/templates");
    }
  }

  return (
    <section
      ref={wrapperRef}
      className={reducedMotion ? "relative min-h-screen hero-bg" : "relative h-[440vh]"}
    >
      <div
        className={`${
          reducedMotion ? "relative min-h-screen py-24" : "sticky top-0 h-screen"
        } hero-bg overflow-hidden flex flex-col justify-between`}
      >
        {/* Full-bleed 3D Git workflow canvas */}
        {!reducedMotion ? (
          <div className="absolute inset-0 z-0 pointer-events-none">
            <GitHeroScene progress={progress} profile={profile} />
          </div>
        ) : (
          <div className="hidden lg:flex absolute right-12 top-1/2 -translate-y-1/2 w-[460px] flex-col gap-3 z-0">
            <div className="hairline-card p-5">
              <p className="micro-label text-[var(--accent)]">01 / Profile</p>
              <p className="text-[22px] font-semibold mt-1">{profile.name}</p>
              <p className="font-mono text-[12px] text-[var(--ink-mute)]">
                @{profile.login} · {profile.publicRepos} repos · {profile.totalStars} stars
              </p>
            </div>
            <div className="hairline-card p-5 bg-[#171715] text-[#F5EFE3]">
              <p className="micro-label text-[#4AD66D]">Pull request #1</p>
              <p className="font-mono text-[12px] mt-2 text-[#4AD66D]">
                + &lt;img src=&quot;gitfaces.svg&quot; /&gt;
              </p>
              <p className="font-mono text-[12px] text-[#9D9589]">
                Nothing changes until you approve it.
              </p>
            </div>
          </div>
        )}

        {/* Left white-to-transparent fade for effortless text legibility */}
        <div className="hero-left-fade absolute inset-0 z-10 pointer-events-none" />

        {/* Top hairline meta row */}
        <div className="relative z-20 pt-20 sm:pt-22 px-5 sm:px-8 mx-auto w-full max-w-[1440px] flex items-center justify-between">
          <p className="micro-label text-[var(--ink-mute)]">
            Your GitHub, beautifully told.
          </p>
          <p className="micro-label text-[var(--ink-mute)] hidden sm:block">
            From username to live · 5 steps
          </p>
        </div>

        {/* Left editorial column */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 flex-1 flex items-center">
          <div className="w-full md:max-w-[410px] grid gap-6">
            {/* Step number + dashed hairline */}
            <div className="flex items-center gap-3">
              <span className="text-[38px] leading-none font-light tracking-[-0.03em] text-[var(--accent)] tabular-nums">
                {step.num}
              </span>
              <span className="text-[var(--ink-mute)] tracking-[0.22em] text-[12px] font-mono select-none">
                —— - - - -
              </span>
            </div>

            {/* Dynamic heading & concise body copy */}
            <div key={step.num} className="grid gap-3 transition-all duration-300">
              <h1 className="text-[34px] sm:text-[42px] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--ink)]">
                {step.heading}
              </h1>
              <p className="text-[15px] sm:text-[16px] leading-[1.5] text-[var(--ink-soft)] max-w-[38ch]">
                {step.body}
              </p>
            </div>

            {/* Username input — rectangular 1px border, attached submit */}
            <form onSubmit={handleSubmit} className="grid gap-2">
              <label htmlFor="hero-username" className="sr-only">
                GitHub username
              </label>
              <div className="flex items-stretch border border-[var(--ink)] rounded-[3px] overflow-hidden bg-[#FBF6EC]/90">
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
                  className="bg-[var(--ink)] text-white px-4 text-[13px] font-medium hover:bg-[#1E1B18] transition-colors shrink-0 cursor-pointer"
                >
                  Try now
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 min-h-[18px]">
                <span className="font-mono text-[11px] text-[var(--ink-mute)]">
                  {loadingUser
                    ? "Fetching public profile…"
                    : userHint || "No sign-in needed to preview."}
                </span>
                <Link
                  href={username ? `/portfolio?u=${encodeURIComponent(sanitizeUsername(username))}` : "/portfolio"}
                  className="font-mono text-[11px] text-[var(--ink)] hover:text-[var(--accent)] inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  Build a portfolio <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </form>

            {/* 5-step vertical list (horizontal scroller on mobile) */}
            <nav
              aria-label="Workflow steps"
              className="border-t border-[var(--hairline)] flex md:grid overflow-x-auto thin-scroll"
            >
              {HERO_STEPS.map((s, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => jumpToStep(idx)}
                    className={`flex items-center gap-3 py-2.5 px-2 md:px-0 border-b border-[var(--hairline)] text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive ? "text-[var(--ink)] font-semibold" : "text-[var(--ink-mute)] hover:text-[var(--ink-soft)]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] ${
                        isActive ? "text-[var(--accent)]" : "text-[var(--ink-mute)]"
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
        </div>

        {/* Bottom bar + Giant cropped word */}
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 pb-6 flex items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="micro-label text-[var(--ink-mute)]">
              Scroll to merge the profile
            </span>
            <Link href="/templates" className="btn-primary !py-2 !px-3.5 text-[13px]">
              Try with your username
              <ArrowRight className="w-3.5 h-3.5 btn-arrow" />
            </Link>
          </div>
        </div>

        {/* Giant cropped display word pinned bottom-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-[-1vw] bottom-[-3.8vw] z-10 font-bold tracking-[-0.045em] leading-[0.8] text-[var(--ink)] opacity-[0.96]"
          style={{ fontSize: "clamp(108px, 21vw, 310px)" }}
        >
          {step.word}
        </div>
      </div>
    </section>
  );
}
