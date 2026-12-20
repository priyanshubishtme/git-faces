"use client";

import { useState } from "react";
import Link from "next/link";
import { buildSampleProfile } from "@/lib/sample-profile";
import type { ProfileData } from "@/lib/types";
import { formatCompact, sanitizeUsername } from "@/lib/utils";

export default function GithubWrappedPage() {
  const [input, setInput] = useState("");
  const [profile, setProfile] = useState<ProfileData>(() => buildSampleProfile("priyanshubishtme"));
  const [loading, setLoading] = useState(false);

  const [error,setError]=useState(false)
  async function load(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(input);
    if (!clean) return;
    setError(false);setLoading(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      if(!res.ok)throw Error();setProfile(await res.json())
    }catch{setError(true)
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 sm:px-8 pt-24 pb-20 grid gap-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--hairline)] pb-8">
        <div className="grid gap-2">
          <span className="micro-label text-[var(--accent)]">Tool · Story</span>
          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.05]">
            GitHub Wrapped
          </h1>
          <p className="text-[16px] text-[var(--ink-soft)]">
            Explore your most used languages, projects and activity over the last year.
          </p>
        </div>
        <form onSubmit={load} className="flex border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85 w-full md:w-auto">
          <span className="inline-flex items-center pl-3 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">@</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="github-username"
            className="flex-1 min-w-0 py-2 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
          />
          <button type="submit" className="bg-[var(--ink)] text-white px-4 text-[13px] font-medium cursor-pointer">
            {loading ? "Loading…" : "Generate"}
          </button>
        </form>
      </div>
      <section className="grid gap-3">
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <strong>@{profile.login} {profile.contributions.estimated?"· Estimated activity":""}</strong>
          <a className="btn-secondary" download={profile.login+"-snake.svg"} href={`/api/widget/snake/${profile.login}.svg?palette=dark&accent=green${profile.source==="sample"?"&mode=sample":""}`}>Download snake SVG ↓</a>
        </div>
        <img src={`/api/widget/snake/${profile.login}.svg?palette=dark&accent=green${profile.source==="sample"?"&mode=sample":""}`} className="w-full rounded-xl" alt="Animated contribution calendar"/>
      </section>
      {error&&<p role="alert">Could not load your account. Check the username and try again.</p>}
      {profile.source==="sample"&&<p className="micro-label">Sample report</p>}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#0A0A0A] text-[#FBF6EC] p-6 rounded-[4px] flex flex-col justify-between min-h-[220px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C4572B]">01 / Total activity</span>
          <div>
            <p className="text-[52px] font-semibold tracking-[-0.04em] leading-none">
              {formatCompact(profile.contributions.total)}
            </p>
            <p className="text-[14px] text-white/70 mt-2">
              contributions across {profile.contributions.activeDays} active days
            </p>
          </div>
        </div>

        <div className="hairline-card p-6 flex flex-col justify-between min-h-[220px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">02 / Longest streak</span>
          <div>
            <p className="text-[52px] font-semibold tracking-[-0.04em] leading-none">
              {profile.contributions.bestStreak}d
            </p>
            <p className="text-[14px] text-[var(--ink-soft)] mt-2">
              current streak: {profile.contributions.currentStreak} days
            </p>
          </div>
        </div>

        <div className="bg-[#2F8F4E] text-white p-6 rounded-[4px] flex flex-col justify-between min-h-[220px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/80">03 / Community stars</span>
          <div>
            <p className="text-[52px] font-semibold tracking-[-0.04em] leading-none">
              {formatCompact(profile.totalStars)}
            </p>
            <p className="text-[14px] text-white/85 mt-2">
              across {profile.publicRepos} public repositories
            </p>
          </div>
        </div>

        <div className="hairline-card p-6 md:col-span-2 grid gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-mute)]">
            04 / Top languages
          </span>
          <div className="grid gap-2.5">
            {profile.languages.slice(0, 5).map((l) => (
              <div key={l.name} className="grid gap-1">
                <div className="flex justify-between text-[13px] font-mono">
                  <span>{l.name}</span>
                  <span className="text-[var(--ink-mute)]">{l.percent}%</span>
                </div>
                <div className="h-2 bg-[var(--hairline)] rounded-[2px] overflow-hidden">
                  <div className="h-full" style={{ width: `${l.percent}%`, backgroundColor: l.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hairline-card p-6 flex flex-col justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-mute)]">
            05 / Signature build
          </span>
          <div>
            <p className="text-[24px] font-semibold tracking-[-0.02em]">
              {profile.repos[0]?.name || "profile"}
            </p>
            <p className="text-[13px] text-[var(--ink-soft)] mt-1">
              {profile.repos[0]?.description || "Your standout repository this year."}
            </p>
          </div>
          <Link
            href={`/templates?u=${encodeURIComponent(profile.login)}`}
            className="btn-primary text-[13px] w-full"
          >
            Put this on your README →
          </Link>
        </div>
      </div>
    </div>
  );
}
