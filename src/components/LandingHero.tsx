"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buildSampleProfile } from "@/lib/sample-profile";
import type { ProfileData } from "@/lib/types";
import { formatCompact, sanitizeUsername } from "@/lib/utils";

const GitHeroScene = dynamic(
  () => import("./GitHeroScene").then((m) => m.GitHeroScene),
  { ssr: false },
);

export function LandingHero() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<ProfileData>(() => buildSampleProfile("octocat"));
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = heroRef.current;
      if (!el) return;
      const h = el.offsetHeight || 800;
      setScrollProgress(Math.max(0, Math.min(1, window.scrollY / h)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Live personalize the 3D scene as the user types
  useEffect(() => {
    const clean = sanitizeUsername(username);
    if (clean.length < 3) return;
    const t = setTimeout(async () => {
      setFetching(true);
      try {
        const res = await fetch(`/api/github/${encodeURIComponent(clean)}?fallback=0`);
        if (res.ok) setProfile((await res.json()) as ProfileData);
      } catch {
        // leave current 3D profile intact
      } finally {
        setFetching(false);
      }
    }, 550);
    return () => clearTimeout(t);
  }, [username]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(username);
    router.push(clean ? `/templates?u=${encodeURIComponent(clean)}` : "/templates");
  }

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100svh] w-full bg-[#171914] text-[#F3F0E8] overflow-hidden studio-grid-dark flex flex-col justify-between"
    >
      {/* Full-bleed interactive 3D Developer Identity Scene */}
      {!reducedMotion && (
        <div className="absolute inset-0 z-0">
          <GitHeroScene profile={profile} scrollProgress={scrollProgress} />
        </div>
      )}

      {/* Subtle directional vignette ONLY on the left text side so 3D centerpiece glows unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(92deg, rgba(23,25,20,0.92) 0%, rgba(23,25,20,0.68) 38%, rgba(23,25,20,0.12) 68%, rgba(23,25,20,0.35) 100%)",
        }}
      />

      {/* Top breathing spacer under fixed navbar */}
      <div className="relative z-10 h-[84px]" />

      {/* Asymmetric Editorial Foreground */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 lg:px-10 py-10 flex-1 flex flex-col justify-center">
        <div className="max-w-[540px] grid gap-7">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#D7FF62]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7FF62]">
              Developer Identity Studio
            </span>
          </div>

          {/* Monumental Display Headline */}
          <h1 className="font-display text-[48px] sm:text-[64px] lg:text-[74px] font-medium leading-[0.98] tracking-[-0.04em] text-[#F3F0E8]">
            Your code has a story.{" "}
            <span className="text-[#E36C42]">Give it a face.</span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-[16px] sm:text-[18px] leading-[1.58] text-[#C8C9BF] max-w-[44ch]">
            Your repositories, experiments and contributions, transformed into a developer identity that feels unmistakably yours.
          </p>

          {/* Interactive Username Bar + Primary/Secondary CTAs */}
          <form onSubmit={onSubmit} className="grid gap-3 pt-1">
            <label htmlFor="studio-username" className="sr-only">
              GitHub username
            </label>
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
              <div className="flex-1 flex items-center bg-[#1F221B] border border-[#F3F0E8]/25 focus-within:border-[#D7FF62] rounded-[2px] px-4 transition-colors">
                <span className="font-mono text-[14px] text-[#78966D] mr-1.5">@</span>
                <input
                  id="studio-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="github-username"
                  autoComplete="off"
                  className="w-full bg-transparent py-3.5 font-mono text-[14px] text-[#F3F0E8] placeholder:text-[#77796F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-accent !py-3.5 !px-6 shrink-0"
              >
                Build my face
                <ArrowRight className="w-4 h-4 btn-arrow" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="font-mono text-[11px] text-[#9A9C92]">
                {fetching
                  ? "Syncing 3D identity…"
                  : "Public profiles preview instantly. No sign-in required."}
              </p>
              <Link
                href={
                  username
                    ? `/portfolio?u=${encodeURIComponent(sanitizeUsername(username))}`
                    : "/portfolio"
                }
                className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#F3F0E8] hover:text-[#D7FF62] inline-flex items-center gap-1.5 transition-colors"
              >
                Explore portfolios <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Bottom studio telemetry bar */}
      <div className="relative z-10 border-t border-[#F3F0E8]/12 bg-[#171914]/65 backdrop-blur-xs">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#9A9C92]">
          <div className="flex flex-wrap items-center gap-5">
            <span>
              SCENE: <strong className="text-[#F3F0E8]">@{profile.login}</strong>
            </span>
            <span>
              REPOS: <strong className="text-[#F3F0E8]">{profile.publicRepos}</strong>
            </span>
            <span>
              STARS: <strong className="text-[#D7FF62]">{formatCompact(profile.totalStars)}</strong>
            </span>
          </div>
          <span className="hidden sm:inline">Move cursor to orbit · Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}
