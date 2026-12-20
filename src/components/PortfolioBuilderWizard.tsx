"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Download,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { rewriteCopyByToneAndGoal } from "@/lib/portfolio-generator";
import { buildSampleProfile } from "@/lib/sample-profile";
import { getPortfolioSkin, PORTFOLIO_SKINS } from "@/lib/skin-catalog";
import type { Goal, ProfileData, Tone } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Profile" },
  { id: 2, label: "Customize" },
  { id: 3, label: "Draft" },
  { id: 4, label: "Publish" },
] as const;

const GOALS: Array<{ id: Goal; label: string; hint: string }> = [
  { id: "get-hired", label: "Get hired", hint: "Clear impact and engineering depth" },
  { id: "win-clients", label: "Win clients", hint: "Leans toward services and outcomes" },
  { id: "open-source", label: "Show open source", hint: "Highlights repos, stars, and shipping" },
];

const TONES: Array<{ id: Tone; label: string }> = [
  { id: "premium", label: "Premium" },
  { id: "technical", label: "Technical" },
  { id: "minimal", label: "Minimal" },
  { id: "playful", label: "Playful" },
  { id: "founder", label: "Founder" },
];

export function PortfolioBuilderWizard({
  initialUsername = "",
  initialTemplate = "kinetic-editorial",
}: {
  initialUsername?: string;
  initialTemplate?: string;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [usernameInput, setUsernameInput] = useState(initialUsername);
  const [profile, setProfile] = useState<ProfileData>(() =>
    buildSampleProfile(sanitizeUsername(initialUsername) || "priyanshubishtme"),
  );
  const [loadingProfile, setLoadingProfile] = useState(false);

  const [templateSlug, setTemplateSlug] = useState(() =>
    getPortfolioSkin(initialTemplate) ? initialTemplate : "kinetic-editorial",
  );
  const [goal, setGoal] = useState<Goal>("get-hired");
  const [tone, setTone] = useState<Tone>("premium");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "phone">("desktop");
  const [customHeadline, setCustomHeadline] = useState("");
  const [customIntro, setCustomIntro] = useState("");
  const [availability, setAvailability] = useState("Open to opportunities");
  const [showStats, setShowStats] = useState(true);
  const [showLanguages, setShowLanguages] = useState(true);
  const [showRepos, setShowRepos] = useState(true);

  const [draftProgress, setDraftProgress] = useState(0);
  const [draftReady, setDraftReady] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [published, setPublished] = useState(false);

  const activeSkin = getPortfolioSkin(templateSlug) ?? PORTFOLIO_SKINS[0];
  const copy = useMemo(
    () => rewriteCopyByToneAndGoal(profile, tone, goal),
    [profile, tone, goal],
  );

  async function loadGithub(raw: string) {
    const clean = sanitizeUsername(raw);
    if (!clean) return;
    setLoadingProfile(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}?fallback=1`);
      if (res.ok) setProfile((await res.json()) as ProfileData);
    } finally {
      setLoadingProfile(false);
    }
  }

  useEffect(() => {
    if (initialUsername) {
      loadGithub(initialUsername);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUsername]);

  function startDraft() {
    setDraftReady(false);
    setDraftProgress(10);
    const interval = setInterval(() => {
      setDraftProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDraftReady(true);
          return 100;
        }
        return prev + 18;
      });
    }, 320);
  }

  async function handleDownloadZip() {
    setExporting(true);
    try {
      const res = await fetch("/api/portfolio/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: profile.login,
          slug: templateSlug,
          tone,
          goal,
        }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${profile.login}-portfolio.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  const widthClass =
    viewport === "phone"
      ? "max-w-[360px]"
      : viewport === "tablet"
      ? "max-w-[680px]"
      : "max-w-full";

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 pb-20">
      {/* Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--hairline)]">
        <div>
          <span className="micro-label text-[var(--accent)]">Portfolio Builder Wizard</span>
          <h1 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.02em] mt-1">
            {activeSkin.name} · @{profile.login}
          </h1>
        </div>
        <ol className="flex items-center gap-2 overflow-x-auto">
          {STEPS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setStep(s.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] border text-[12px] font-mono uppercase tracking-[0.05em] cursor-pointer whitespace-nowrap ${
                  step === s.id
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : step > s.id
                    ? "border-[var(--git-add)] text-[#216B39]"
                    : "border-[var(--hairline)] text-[var(--ink-mute)]"
                }`}
              >
                <span>0{s.id}</span>
                <span>{s.label}</span>
                {step > s.id && <Check className="w-3 h-3" />}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Main split */}
      <div className="grid lg:grid-cols-[360px_1fr] gap-6 pt-6 items-start">
        {/* Left control column */}
        <aside className="hairline-card p-5 grid gap-5">
          {step === 1 && (
            <>
              <div className="grid gap-2">
                <label htmlFor="wiz-user" className="micro-label text-[var(--ink-mute)]">
                  GitHub username
                </label>
                <div className="flex border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85">
                  <input
                    id="wiz-user"
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="priyanshubishtme"
                    className="flex-1 min-w-0 px-3 py-2 font-mono text-[13px] bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => loadGithub(usernameInput)}
                    className="bg-[var(--ink)] text-white px-3.5 text-[12px] font-mono cursor-pointer"
                  >
                    {loadingProfile ? "…" : "Load"}
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <span className="micro-label text-[var(--ink-mute)]">
                  What is this portfolio for?
                </span>
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`p-3 rounded-[3px] border text-left transition-colors cursor-pointer ${
                      goal === g.id
                        ? "border-[var(--ink)] bg-black/5"
                        : "border-[var(--hairline)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <span className="text-[14px] font-medium block">{g.label}</span>
                    <span className="text-[12px] text-[var(--ink-mute)]">{g.hint}</span>
                  </button>
                ))}
              </div>

              <button type="button" onClick={() => setStep(2)} className="btn-primary w-full">
                Continue to customize →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-2">
                <span className="micro-label text-[var(--ink-mute)]">Template</span>
                <select
                  value={templateSlug}
                  onChange={(e) => setTemplateSlug(e.target.value)}
                  className="bg-white/85 border border-[var(--ink)] rounded-[3px] px-3 py-2 text-[14px]"
                >
                  {PORTFOLIO_SKINS.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name} ({s.tier})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <span className="micro-label text-[var(--ink-mute)]">Writing tone</span>
                <div className="flex flex-wrap gap-1.5">
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`px-3 py-1.5 rounded-[2px] border text-[12px] font-mono cursor-pointer ${
                        tone === t.id
                          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                          : "border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--ink)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="text-[12px] text-[var(--ink-mute)]">
                  Copy updates immediately for review. Keep your original wording anytime.
                </p>
              </div>

              <div className="grid gap-2.5 pt-2 border-t border-[var(--hairline)]">
                <span className="micro-label text-[var(--ink-mute)]">Custom overrides</span>
                <input
                  value={customHeadline}
                  onChange={(e) => setCustomHeadline(e.target.value)}
                  placeholder="Custom headline (optional)"
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px]"
                />
                <textarea
                  value={customIntro}
                  onChange={(e) => setCustomIntro(e.target.value)}
                  placeholder="Custom bio / intro (optional)"
                  rows={2}
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px] resize-none"
                />
                <input
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="Status badge (e.g. Available for freelance)"
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px]"
                />
                <div className="grid gap-1 text-[12px] pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showStats} onChange={(e) => setShowStats(e.target.checked)} />
                    Show stats strip
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showLanguages} onChange={(e) => setShowLanguages(e.target.checked)} />
                    Show top languages
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showRepos} onChange={(e) => setShowRepos(e.target.checked)} />
                    Show featured repositories
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(3);
                    startDraft();
                  }}
                  className="btn-primary flex-1"
                >
                  Create draft →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid gap-2">
                <span className="micro-label text-[var(--accent)]">Draft generation</span>
                <p className="text-[14px] text-[var(--ink-soft)]">
                  {draftReady
                    ? "Your portfolio draft is ready to preview, export as ZIP, or publish."
                    : "Assembling repositories, languages, and rewritten copy…"}
                </p>
                <div className="h-2 bg-[var(--hairline)] rounded-[2px] overflow-hidden mt-2">
                  <div
                    className="h-full bg-[var(--git-add)] transition-all duration-300"
                    style={{ width: `${draftProgress}%` }}
                  />
                </div>
                <p className="font-mono text-[11px] text-[var(--ink-mute)]">
                  Free plan includes 1 portfolio draft per month.
                </p>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1">
                  Back
                </button>
                <button
                  type="button"
                  disabled={!draftReady}
                  onClick={() => setStep(4)}
                  className="btn-primary flex-1 disabled:opacity-45"
                >
                  Publish options →
                </button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="grid gap-3">
                <span className="micro-label text-[var(--git-add)]">Ready to ship</span>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={exporting}
                  className="btn-secondary w-full"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? "Building ZIP…" : "Download ZIP (offline static site)"}
                </button>
                <button
                  type="button"
                  onClick={() => setPublished((p) => !p)}
                  className={`${published ? "btn-secondary" : "btn-green"} w-full`}
                >
                  <Globe className="w-4 h-4" />
                  {published ? "Unpublish live link" : `Publish at /p/${profile.login}`}
                </button>
                {published && (
                  <Link
                    href={`/p/${encodeURIComponent(profile.login)}?template=${templateSlug}&tone=${tone}&goal=${goal}`}
                    className="block p-3 border border-[var(--git-add)]/50 bg-[var(--git-add)]/8 rounded-[3px] font-mono text-[12px] text-[#1E6334] hover:underline"
                  >
                    Live: /p/{profile.login} →
                  </Link>
                )}
              </div>

              <button type="button" onClick={() => setStep(2)} className="btn-secondary w-full">
                Adjust template or tone
              </button>
            </>
          )}
        </aside>

        {/* Right live preview */}
        <section className="grid gap-3">
          <div className="flex items-center justify-between">
            <span className="micro-label text-[var(--ink-mute)]">
              Live preview · {activeSkin.name}
            </span>
            <div className="inline-flex border border-[var(--hairline)] rounded-[3px] overflow-hidden bg-[#FBF6EC]">
              {[
                { id: "desktop" as const, icon: Monitor, label: "Desktop" },
                { id: "tablet" as const, icon: Tablet, label: "Tablet" },
                { id: "phone" as const, icon: Smartphone, label: "Phone" },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewport(v.id)}
                  aria-label={`${v.label} preview`}
                  className={`p-1.5 cursor-pointer ${
                    viewport === v.id ? "bg-[var(--ink)] text-white" : "text-[var(--ink-mute)] hover:text-[var(--ink)]"
                  }`}
                >
                  <v.icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center bg-black/5 border border-[var(--hairline)] rounded-[4px] p-4 sm:p-6">
            <div
              className={`w-full ${widthClass} transition-all duration-200 rounded-[4px] border border-[var(--hairline)] overflow-hidden p-6 sm:p-10`}
              style={{ backgroundColor: activeSkin.bgHex, color: activeSkin.fgHex }}
            >
              <div className="flex items-center justify-between pb-4 border-b border-current/15 font-mono text-[11px] uppercase tracking-[0.06em] opacity-75">
                <span>@{profile.login}</span>
                <span>{activeSkin.style}</span>
              </div>

              <div className="py-10 grid gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: activeSkin.accentHex }}>
                    {profile.location || "Developer Portfolio"}
                  </span>
                  {availability && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 rounded-[2px] border border-current/25">
                      {availability}
                    </span>
                  )}
                </div>
                <h2 className="text-[28px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.05]">
                  {customHeadline || copy.headline}
                </h2>
                <p className="text-[15px] opacity-80 max-w-[52ch]">{customIntro || copy.intro}</p>
                <div>
                  <span
                    className="inline-block px-4 py-2 text-[13px] font-medium rounded-[3px]"
                    style={{ backgroundColor: activeSkin.fgHex, color: activeSkin.bgHex }}
                  >
                    {copy.ctaLabel} →
                  </span>
                </div>
              </div>

              {showStats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-current/15">
                  <div>
                    <p className="text-[22px] font-semibold">{profile.publicRepos}</p>
                    <p className="font-mono text-[10px] uppercase opacity-65">Repos</p>
                  </div>
                  <div>
                    <p className="text-[22px] font-semibold">{profile.totalStars}</p>
                    <p className="font-mono text-[10px] uppercase opacity-65">Stars</p>
                  </div>
                  <div>
                    <p className="text-[22px] font-semibold">{profile.contributions.total}</p>
                    <p className="font-mono text-[10px] uppercase opacity-65">Activity</p>
                  </div>
                  <div>
                    <p className="text-[22px] font-semibold">{profile.contributions.bestStreak}d</p>
                    <p className="font-mono text-[10px] uppercase opacity-65">Streak</p>
                  </div>
                </div>
              )}

              {showLanguages && profile.languages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-5">
                  {profile.languages.slice(0, 5).map((l) => (
                    <span key={l.name} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-current/15 text-[12px] font-mono">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                      {l.name} {l.percent}%
                    </span>
                  ))}
                </div>
              )}

              {showRepos && (
                <div className="grid sm:grid-cols-2 gap-3 pt-6">
                  {profile.repos.slice(0, 4).map((r) => (
                    <div key={r.name} className="p-4 border border-current/15 rounded-[3px] grid gap-1">
                      <div className="flex justify-between gap-2 text-[14px] font-medium">
                        <span className="truncate">{r.name}</span>
                        <span className="font-mono text-[11px] opacity-75 shrink-0">★ {r.stars}</span>
                      </div>
                      <p className="text-[12px] opacity-70 line-clamp-2">
                        {r.description || "A project in progress."}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
