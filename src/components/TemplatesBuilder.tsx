"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  GitPullRequest,
  Play,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { buildReadmeMarkdown } from "@/lib/readme-markdown";
import { buildSampleProfile } from "@/lib/sample-profile";
import {
  computeMatchScore,
  getReadmeSkin,
  rankSimilarToReadme,
  README_SKINS,
} from "@/lib/skin-catalog";
import {
  ACCENT_TOKENS,
  PALETTE_LABELS,
  type AccentId,
  type PaletteId,
  type ProfileData,
} from "@/lib/types";
import { formatCompact, sanitizeUsername } from "@/lib/utils";

const FILTER_CHIPS = [
  "All templates",
  "Free",
  "Pro",
  "Animated",
  "Hiring",
  "Open source",
  "Creative",
  "Technical",
  "Saved",
] as const;

const PALETTES: PaletteId[] = ["dark", "light", "terminal", "jewel", "warm"];

export function TemplatesBuilder({
  initialUsername = "",
  initialSkinSlug = "pixel-studio",
}: {
  initialUsername?: string;
  initialSkinSlug?: string;
}) {
  const [usernameInput, setUsernameInput] = useState(initialUsername);
  const [profile, setProfile] = useState<ProfileData>(() =>
    buildSampleProfile(sanitizeUsername(initialUsername) || "priyanshubishtme"),
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedSlug, setSelectedSlug] = useState(() =>
    getReadmeSkin(initialSkinSlug) ? initialSkinSlug : "pixel-studio",
  );
  const [palette, setPalette] = useState<PaletteId>(
    () => getReadmeSkin(initialSkinSlug)?.previewTheme ?? "dark",
  );
  const [accent, setAccent] = useState<AccentId>("copper");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All templates");
  const [sortBy, setSortBy] = useState<"featured" | "saves" | "match">("featured");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [similarBoost, setSimilarBoost] = useState<Record<string, number> | null>(null);

  const [previewTab, setPreviewTab] = useState<"preview" | "code">("preview");
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [extraSections, setExtraSections] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [prModal, setPrModal] = useState<{
    open: boolean;
    loading: boolean;
    message?: string;
    steps?: string[];
    prUrl?: string;
    error?: string;
  }>({ open: false, loading: false });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("gitfaces_saved_readme") || "[]");
      if (Array.isArray(saved)) setSavedSlugs(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleSave(slug: string) {
    setSavedSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("gitfaces_saved_readme", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function fetchUser(raw: string) {
    const clean = sanitizeUsername(raw);
    if (!clean) {
      setErrorMsg("Enter a GitHub username to personalize previews.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not load that GitHub profile.");
        return;
      }
      setProfile(data as ProfileData);
    } catch {
      setErrorMsg("Network error while fetching GitHub data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialUsername) {
      fetchUser(initialUsername);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUsername]);

  const rankedSkins = useMemo(() => {
    const scores = new Map<string, number>();
    for (const s of README_SKINS) {
      const base = computeMatchScore(s, profile);
      const sim = similarBoost?.[s.slug] ?? 0;
      scores.set(s.slug, Math.min(99, base + sim));
    }

    const q = search.trim().toLowerCase();
    const list = README_SKINS.filter((s) => {
      if (activeFilter === "Free" && s.tier !== "free") return false;
      if (activeFilter === "Pro" && s.tier !== "pro") return false;
      if (activeFilter === "Animated" && !s.animated) return false;
      if (activeFilter === "Saved" && !savedSlugs.includes(s.slug)) return false;
      if (
        !["All templates", "Free", "Pro", "Animated", "Saved"].includes(activeFilter) &&
        !s.tags.includes(activeFilter)
      ) {
        return false;
      }
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "saves") return b.saves - a.saves;
      if (sortBy === "match") return (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0);
      return b.featuredScore - a.featuredScore;
    });

    return list.map((skin) => ({ skin, match: scores.get(skin.slug) ?? 72 }));
  }, [activeFilter, profile, savedSlugs, search, similarBoost, sortBy]);

  const bestMatchSlug = useMemo(() => {
    let topSlug = README_SKINS[0].slug;
    let topScore = -1;
    for (const item of rankedSkins) {
      if (item.match > topScore) {
        topScore = item.match;
        topSlug = item.skin.slug;
      }
    }
    return topSlug;
  }, [rankedSkins]);

  const selectedSkin = getReadmeSkin(selectedSlug) ?? README_SKINS[0];
  const baseUrl =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const svgUrl = `/api/skin/${selectedSkin.slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}${profile.source === "sample" ? "&mode=sample" : ""}`;

  const markdown = useMemo(
    () =>
      buildReadmeMarkdown({
        profile,
        slug: selectedSkin.slug,
        palette,
        accent,
        baseUrl,
        includeDiagram,
        extraSections,
      }),
    [profile, selectedSkin.slug, palette, accent, baseUrl, includeDiagram, extraSections],
  );

  async function copyMarkdown() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function downloadMarkdown() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function openPublishPr() {
    setPrModal({ open: true, loading: true });
    try {
      const res = await fetch("/api/publish/readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: profile.login, markdown }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setPrModal({
          open: true,
          loading: false,
          message: data.message,
          steps: data.steps,
        });
        return;
      }
      if (!res.ok) {
        setPrModal({ open: true, loading: false, error: data.error });
        return;
      }
      setPrModal({
        open: true,
        loading: false,
        prUrl: data.prUrl,
        message: `Pull request #${data.prNumber} is ready on GitHub.`,
      });
    } catch {
      setPrModal({ open: true, loading: false, error: "Could not contact publish service." });
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 pb-16">
      {/* Header row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--hairline)]">
        <div className="grid gap-2">
          <div className="flex items-center gap-3">
            <span className="micro-label text-[var(--accent)]">README Builder</span>
            <Link
              href="/learn/readme-tutorial"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-mute)] hover:text-[var(--ink)] border border-[var(--hairline)] rounded-[2px] px-2 py-0.5"
            >
              <Play className="w-3 h-3" /> How it works · 2 min
            </Link>
          </div>
          <h1 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.06]">
            Your next README starts here.
          </h1>
          <p className="text-[15px] text-[var(--ink-soft)]">
            Choose a look. Make it yours with your GitHub profile.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchUser(usernameInput);
          }}
          className="grid gap-1.5 w-full lg:w-auto lg:min-w-[390px]"
        >
          <label htmlFor="builder-user" className="micro-label text-[var(--ink-mute)]">
            GitHub username
          </label>
          <div className="flex items-stretch border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/80">
            <span className="inline-flex items-center pl-3 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">
              @
            </span>
            <input
              id="builder-user"
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="priyanshubishtme"
              className="flex-1 min-w-0 bg-transparent py-2 pr-2 font-mono text-[13px] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-green !rounded-none !border-0 !py-2 !px-4 text-[13px] shrink-0 disabled:opacity-60"
            >
              {loading ? "Loading…" : "Personalize previews"}
            </button>
          </div>
          <p className="text-[11px] text-[var(--ink-mute)] font-mono">
            Uses public GitHub profile data. No sign-in required to preview.
          </p>
          {errorMsg && (
            <p className="text-[12px] text-[var(--git-del)] font-medium">{errorMsg}</p>
          )}
        </form>
      </div>

      {/* Profile strip */}
      <div className="py-5 border-b border-[var(--hairline)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-11 h-11 rounded-[4px] border border-[var(--hairline)] shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[16px] font-semibold truncate">{profile.name}</span>
              <span className="font-mono text-[12px] text-[var(--ink-mute)]">
                @{profile.login}
                {profile.location ? ` · ${profile.location}` : ""}
              </span>
              <a
                href={`https://github.com/${profile.login}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
              >
                GitHub <ExternalLink className="w-3 h-3" />
              </a>
              {profile.source === "sample" && (
                <span className="badge">Sample preview</span>
              )}
            </div>
            <p className="font-mono text-[12px] text-[var(--ink-soft)] mt-0.5">
              {profile.publicRepos} repositories · {formatCompact(profile.followers)} followers ·{" "}
              {formatCompact(profile.contributions.total)} contributions
              {profile.contributions.estimated ? " (est.)" : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setExtraSections((prev) =>
                prev.includes("currently-building")
                  ? prev.filter((x) => x !== "currently-building")
                  : [...prev, "currently-building"],
              )
            }
            className={`btn-secondary !py-1.5 !px-3 text-[12px] ${
              extraSections.includes("currently-building") ? "!bg-[var(--ink)] !text-white" : ""
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {extraSections.includes("currently-building") ? "Section added" : "Add to your README"}
          </button>
          <button
            type="button"
            onClick={() => setIncludeDiagram((v) => !v)}
            className={`btn-secondary !py-1.5 !px-3 text-[12px] ${
              includeDiagram ? "!bg-[var(--ink)] !text-white" : ""
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {includeDiagram ? "Diagram included" : "Add a diagram"}
          </button>
        </div>
      </div>

      {/* Main two-column workspace */}
      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-6 pt-6 items-start">
        {/* LEFT: Template browser */}
        <section className="hairline-card p-4 sm:p-5 grid gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-[18px] font-medium">Templates</h2>
              <span className="font-mono text-[12px] text-[var(--ink-mute)]">
                {rankedSkins.length} of {README_SKINS.length}
              </span>
            </div>
            <select
              aria-label="Sort templates"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "saves" | "match")}
              className="bg-transparent border border-[var(--hairline)] rounded-[3px] px-2.5 py-1 text-[12px] font-mono text-[var(--ink-soft)] focus:border-[var(--ink)] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="saves">Sort: Most saved</option>
              <option value="match">Sort: Best match</option>
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-mute)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates…"
              className="w-full bg-white/75 border border-[var(--hairline)] rounded-[3px] py-2 pl-9 pr-3 text-[14px] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-1.5">
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveFilter(chip)}
                className={`px-2.5 py-1 rounded-[2px] text-[11px] font-mono uppercase tracking-[0.05em] border transition-colors cursor-pointer ${
                  activeFilter === chip
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : "bg-transparent text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)]"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Palette & accent dots */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-y border-[var(--hairline)]">
            <div className="flex flex-wrap gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPalette(p)}
                  className={`px-2 py-0.5 text-[11px] font-mono rounded-[2px] border cursor-pointer ${
                    palette === p
                      ? "border-[var(--ink)] bg-black/5 text-[var(--ink)] font-medium"
                      : "border-transparent text-[var(--ink-mute)] hover:text-[var(--ink)]"
                  }`}
                >
                  {PALETTE_LABELS[p]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5" aria-label="Accent color">
              {ACCENT_TOKENS.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  title={tok.label}
                  onClick={() => setAccent(tok.id)}
                  className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                    accent === tok.id ? "scale-125 border-[var(--ink)]" : "border-black/15"
                  }`}
                  style={{ backgroundColor: tok.hex }}
                  aria-label={`Accent ${tok.label}`}
                />
              ))}
            </div>
          </div>

          {/* Find templates like my current README */}
          <button
            type="button"
            onClick={() => {
              const source = profile.currentReadme || `${profile.bio || ""} ${profile.languages.map((l) => l.name).join(" ")} stats graph`;
              setSimilarBoost(rankSimilarToReadme(source));
              setSortBy("match");
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[3px] border border-[var(--git-add)]/40 bg-[var(--git-add)]/8 text-[#1E6334] text-[13px] font-medium hover:bg-[var(--git-add)]/12 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Find templates like my current README
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Template grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[680px] overflow-y-auto thin-scroll pr-1">
            {rankedSkins.map(({ skin, match }) => {
              const isSelected = skin.slug === selectedSkin.slug;
              const isSaved = savedSlugs.includes(skin.slug);
              const isBest = skin.slug === bestMatchSlug;
              return (
                <div
                  key={skin.slug}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSelectedSlug(skin.slug);
                    setPalette(skin.previewTheme);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedSlug(skin.slug);
                      setPalette(skin.previewTheme);
                    }
                  }}
                  className={`group rounded-[4px] border overflow-hidden text-left transition-colors cursor-pointer bg-[#FBF6EC] ${
                    isSelected
                      ? "border-[var(--ink)] ring-1 ring-[var(--ink)]"
                      : "border-[var(--hairline)] hover:border-[var(--ink)]"
                  }`}
                >
                  <div className="relative aspect-[820/300] bg-[#141414] overflow-hidden border-b border-[var(--hairline)]">
                    <img
                      src={`/api/skin/${skin.slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}&mode=sample`}
                      alt={skin.name}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(skin.slug);
                      }}
                      aria-label={isSaved ? `Unsave ${skin.name}` : `Save ${skin.name}`}
                      className="absolute top-2 right-2 p-1 rounded-[2px] bg-[#0A0A0A]/75 text-white hover:bg-[#0A0A0A] cursor-pointer"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-white" : ""}`} />
                    </button>
                    {isBest && (
                      <span className="absolute bottom-1.5 left-1.5 bg-[var(--accent)] text-white font-mono text-[9px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[2px]">
                        Picked for you · {match}%
                      </span>
                    )}
                  </div>
                  <div className="p-3 grid gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-medium truncate">{skin.name}</span>
                      <span className={`badge ${skin.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                        {skin.tier}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--ink-mute)] line-clamp-2 leading-[1.35]">
                      {skin.description}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[10px] text-[var(--ink-mute)]">
                        {skin.saves + (isSaved ? 1 : 0)} saves
                      </span>
                      <div className="flex gap-1">
                        {skin.animated && <span className="badge">Anim</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Sticky live preview window */}
        <aside className="xl:sticky xl:top-20 hairline-card p-5 grid gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="grid gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[22px] font-medium tracking-[-0.02em]">
                  {selectedSkin.name}
                </h2>
                <button
                  type="button"
                  onClick={() => toggleSave(selectedSkin.slug)}
                  className="badge hover:border-[var(--ink)] cursor-pointer gap-1"
                >
                  <Bookmark
                    className={`w-3 h-3 ${savedSlugs.includes(selectedSkin.slug) ? "fill-current" : ""}`}
                  />
                  {savedSlugs.includes(selectedSkin.slug) ? "Saved" : "Save"}
                </button>
                <span className={`badge ${selectedSkin.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                  {selectedSkin.tier}
                  {selectedSkin.author ? ` · @${selectedSkin.author.handle}` : ""}
                </span>
              </div>
              <p className="text-[13px] text-[var(--ink-soft)] max-w-[54ch]">
                {selectedSkin.description}
              </p>
              {selectedSkin.tier === "pro" && selectedSkin.recommendedFallback && (
                <button
                  type="button"
                  onClick={() => setSelectedSlug(selectedSkin.recommendedFallback!)}
                  className="text-left text-[12px] font-mono text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Want a free one? Switch to {getReadmeSkin(selectedSkin.recommendedFallback)?.name} →
                </button>
              )}
            </div>
          </div>

          {selectedSkin.tier === "pro" && (
            <div className="border border-[var(--accent)]/40 bg-[var(--accent)]/6 rounded-[3px] px-3.5 py-2.5 flex items-center justify-between gap-3">
              <p className="text-[12px] text-[var(--ink-soft)]">
                Built from your real profile. Export any Pro skin for <strong>$1.99</strong>, one time.
              </p>
              <Link href="/pricing" className="font-mono text-[11px] uppercase text-[var(--accent-dark)] hover:underline shrink-0">
                View plans →
              </Link>
            </div>
          )}

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={openPublishPr} className="btn-green text-[13px]">
              <GitPullRequest className="w-4 h-4" />
              Publish to GitHub →
            </button>
            <button type="button" onClick={copyMarkdown} className="btn-secondary text-[13px]">
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--git-add)]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy README"}
            </button>
            <button type="button" onClick={downloadMarkdown} className="btn-secondary text-[13px]">
              <Download className="w-3.5 h-3.5" />
              Download README
            </button>
          </div>

          {/* Fake GitHub README window */}
          <div className="rounded-[4px] border border-[#2B313A] bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#161B22] border-b border-[#2B313A]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </span>
                <span className="font-mono text-[12px] text-[#8B949E] truncate">
                  {profile.login} / README.md
                </span>
              </div>
              <div className="flex border border-[#30363D] rounded-[3px] overflow-hidden text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setPreviewTab("preview")}
                  className={`px-2.5 py-1 cursor-pointer ${
                    previewTab === "preview" ? "bg-[#30363D] text-white" : "text-[#8B949E] hover:text-white"
                  }`}
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("code")}
                  className={`px-2.5 py-1 cursor-pointer ${
                    previewTab === "code" ? "bg-[#30363D] text-white" : "text-[#8B949E] hover:text-white"
                  }`}
                >
                  Code
                </button>
              </div>
            </div>

            <div className="p-5 max-h-[540px] overflow-y-auto thin-scroll">
              {previewTab === "preview" ? (
                <div className="grid gap-5">
                  <img
                    src={svgUrl}
                    alt={`${profile.name} live README card`}
                    className="w-full rounded-[6px] border border-[#2B313A]"
                  />

                  <div className="grid gap-2 text-[14px]">
                    <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">
                      About
                    </h3>
                    <p className="text-[#C9D1D9]">
                      {profile.bio || `Hi, I'm ${profile.name}. I build software and ship in the open.`}
                    </p>
                    <ul className="list-disc pl-5 text-[#C9D1D9] grid gap-1 text-[13px]">
                      <li><strong>Repositories:</strong> {profile.publicRepos} public</li>
                      <li><strong>Stars earned:</strong> {profile.totalStars}</li>
                      <li><strong>Activity (12 mo):</strong> {profile.contributions.total} contributions</li>
                      <li><strong>Best streak:</strong> {profile.contributions.bestStreak} days</li>
                      {profile.languages.length > 0 && (
                        <li>
                          <strong>Top stack:</strong>{" "}
                          {profile.languages.slice(0, 4).map((l) => `${l.name} (${l.percent}%)`).join(" · ")}
                        </li>
                      )}
                    </ul>
                  </div>

                  {extraSections.includes("currently-building") && (
                    <div className="grid gap-1.5 text-[13px]">
                      <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">
                        Currently building
                      </h3>
                      <p className="text-[#C9D1D9]">
                        Working on <strong>{profile.repos[0]?.name || "new builds"}</strong> —{" "}
                        {profile.repos[0]?.description || "active development."}
                      </p>
                    </div>
                  )}

                  {profile.repos.length > 0 && (
                    <div className="grid gap-2">
                      <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">
                        Selected repositories
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[12px]">
                          <thead>
                            <tr className="border-b border-[#30363D] text-[#8B949E]">
                              <th className="py-1.5 pr-3 font-medium">Repository</th>
                              <th className="py-1.5 pr-3 font-medium">Language</th>
                              <th className="py-1.5 text-right font-medium">Stars</th>
                            </tr>
                          </thead>
                          <tbody>
                            {profile.repos.slice(0, 5).map((r) => (
                              <tr key={r.name} className="border-b border-[#21262D]">
                                <td className="py-2 pr-3">
                                  <a
                                    href={r.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#58A6FF] hover:underline font-medium"
                                  >
                                    {r.name}
                                  </a>
                                </td>
                                <td className="py-2 pr-3 text-[#C9D1D9]">{r.language || "—"}</td>
                                <td className="py-2 text-right font-mono text-[#C9D1D9]">{r.stars}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {includeDiagram && (
                    <div className="rounded-[4px] border border-[#30363D] bg-[#161B22] p-3 font-mono text-[11px] text-[#8B949E]">
                      [Mermaid diagram included in exported Markdown: @{profile.login} → Commits → {profile.publicRepos} Repos → {profile.totalStars} Stars]
                    </div>
                  )}
                </div>
              ) : (
                <pre className="font-mono text-[12px] leading-[1.55] text-[#C9D1D9] whitespace-pre-wrap break-words">
                  {markdown}
                </pre>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Publish PR modal */}
      {prModal.open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPrModal({ open: false, loading: false })}
        >
          <div
            className="w-full max-w-[460px] bg-[#FBF6EC] border border-[var(--ink)] rounded-[4px] p-6 grid gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="micro-label text-[var(--accent)]">Publish via Pull Request</span>
              <button
                type="button"
                onClick={() => setPrModal({ open: false, loading: false })}
                className="text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {prModal.loading ? (
              <p className="text-[14px] text-[var(--ink-soft)]">Checking GitHub authorization…</p>
            ) : prModal.prUrl ? (
              <div className="grid gap-3">
                <p className="text-[16px] font-medium text-[var(--git-add)]">{prModal.message}</p>
                <a href={prModal.prUrl} target="_blank" rel="noreferrer" className="btn-green">
                  Open Pull Request on GitHub →
                </a>
              </div>
            ) : (
              <div className="grid gap-3">
                <p className="text-[14px] text-[var(--ink-soft)]">
                  {prModal.error || prModal.message}
                </p>
                {prModal.steps && (
                  <ol className="list-decimal pl-5 text-[13px] text-[var(--ink-soft)] grid gap-1 font-mono">
                    {prModal.steps.map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ol>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link href="/signin" className="btn-primary text-[13px]">
                    Sign in with GitHub →
                  </Link>
                  <button type="button" onClick={downloadMarkdown} className="btn-secondary text-[13px]">
                    Download README.md
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
