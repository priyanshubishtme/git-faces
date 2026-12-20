"use client";
import {exportCode} from "@/lib/portable"
import { PublishReadme } from "./PublishReadme";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Play,
  Plus,
  Search,
  Sparkles,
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
  "Animated",
  "Static",
  "Community",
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
  useEffect(()=>{
    const selected=getReadmeSkin(initialSkinSlug)
    if(selected){
      setSelectedSlug(selected.slug)
      setPalette(selected.previewTheme)
    }
  },[initialSkinSlug])
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All templates");
  const [sortBy, setSortBy] = useState<"featured" | "name" | "match">("featured");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [similarBoost, setSimilarBoost] = useState<Record<string, number> | null>(null);

  const [previewTab, setPreviewTab] = useState<"preview" | "code">("preview");
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [extraSections, setExtraSections] = useState<string[]>([]);
  const [isLocal,setLocal]=useState(false)
  useEffect(()=>setLocal(["127.0.0.1","localhost","[::1]"].includes(location.hostname)),[])
  const [snippet,setSnippet]=useState(false)
  const [copied, setCopied] = useState(false);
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
      setSimilarBoost(null);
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
      if(activeFilter==="Static"&&s.animated)return false;
      if (activeFilter === "Animated" && !s.animated) return false;
      if (activeFilter === "Saved" && !savedSlugs.includes(s.slug)) return false;
      if (
        !["All templates", "Static", "Animated", "Saved"].includes(activeFilter) &&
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
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "match") return (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0);
      return b.featuredScore - a.featuredScore;
    });

    return list.map((skin) => ({ skin, match: scores.get(skin.slug) ?? 72 }));
  }, [activeFilter, profile, savedSlugs, search, similarBoost, sortBy]);

  const selectedSkin = getReadmeSkin(selectedSlug) ?? README_SKINS[0];
  const community=selectedSkin.tags.includes("Community")
  const [layout,setLayout]=useState<"table"|"cards"|"list">("table")
  const [motion,setMotion]=useState(true)
  useEffect(()=>{setMotion(!matchMedia("(prefers-reduced-motion: reduce)").matches)},[])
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
        extraSections,layout,
      }),
    [profile, selectedSkin.slug, palette, accent, baseUrl, includeDiagram, extraSections,layout],
  );

  const code=exportCode(markdown,baseUrl)
  async function copyMarkdown() {
    try {await navigator.clipboard.writeText(code)} catch {window.prompt("Copy your Markdown",code); return}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function downloadMarkdown() {
    const blob = new Blob([code], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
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
            Design your README
          </h1>
          <p className="text-[15px] text-[var(--ink-soft)]">
            Choose a template, adjust the colors and preview your profile.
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
              placeholder="GitHub username"
              className="flex-1 min-w-0 bg-transparent py-2 pr-2 font-mono text-[13px] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-green !rounded-none !border-0 !py-2 !px-4 text-[13px] shrink-0 disabled:opacity-60"
            >
              {loading ? "Loading…" : "Load profile"}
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
          <Link
            href={`/builder?skin=${selectedSkin.slug}${profile.source==="sample"?"":"&u="+profile.login}`}
            className="btn-primary !py-1.5 !px-3 text-[12px]"
          >
            <Plus className="w-3.5 h-3.5" />
            Edit in studio
          </Link>
          <Link className="btn-secondary !py-1.5" href={"/builder?tab=import"+(profile.source==="sample"?"":"&u="+profile.login)}>Import README</Link>
          <Link className="btn-secondary !py-1.5" href={"/tools/stats"+(profile.source==="sample"?"":"?u="+profile.login)}>Stats cards ↗</Link>
          <Link className="btn-secondary !py-1.5" href="/inspiration">Profile layouts ↗</Link>
        </div>
      </div>

      {/* Main two-column workspace */}
      <div className="workspace grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-6 pt-6 items-start">
        <div className="jump xl:hidden"><a href="#choices">Templates</a><a href="#preview">Preview &amp; export ↓</a></div>
        <section id="choices" className="hairline-card p-4 sm:p-5 grid gap-4">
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
              onChange={(e) => setSortBy(e.target.value as "featured" | "name" | "match")}
              className="bg-transparent border border-[var(--hairline)] rounded-[3px] px-2.5 py-1 text-[12px] font-mono text-[var(--ink-soft)] focus:border-[var(--ink)] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name">Sort: A–Z</option>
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

          <div className="shelfTools"><span>{rankedSkins.length} designs</span><button aria-pressed={motion} onClick={()=>setMotion(!motion)}>{motion?"Pause previews":"Play previews"}</button></div>
          {!rankedSkins.length&&<button className="btn-secondary" onClick={()=>{setSearch("");setActiveFilter("All templates")}}>No matches · Clear filters</button>}
          {/* Template grid */}
          <div className="choices grid grid-cols-2 gap-3 max-h-[680px] overflow-y-auto thin-scroll pr-1">
            {rankedSkins.map(({ skin, match }) => {
              const isSelected = skin.slug === selectedSkin.slug;
              const isSaved = savedSlugs.includes(skin.slug);

              return (
                <div
                  key={skin.slug}
                  role="button" aria-pressed={isSelected}
                  tabIndex={0}
                  onClick={() => {
                    setSelectedSlug(skin.slug);setPreviewTab("preview");
                    setPalette(skin.previewTheme);
                    if(matchMedia("(max-width:1079px)").matches)document.getElementById("preview")?.scrollIntoView();
                  }}
                  onKeyDown={(e) => {
                    if(e.target!==e.currentTarget)return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedSlug(skin.slug);setPreviewTab("preview");
                      setPalette(skin.previewTheme);
                    if(matchMedia("(max-width:1079px)").matches)document.getElementById("preview")?.scrollIntoView();
                    }
                  }}
                  className={`group rounded-[4px] border overflow-hidden text-left transition-colors cursor-pointer bg-[#FBF6EC] ${
                    isSelected
                      ? "border-[var(--ink)] ring-1 ring-[var(--ink)]"
                      : "border-[var(--hairline)] hover:border-[var(--ink)]"
                  }`}
                >
                  <div className="coverFrame">
                    <img
                      src={`/api/skin/${skin.slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}&mode=sample${motion?"":"&still=1"}`}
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
                  </div>
                  <div className="skinCaption"><strong>{skin.name}</strong>
                  <span>{sortBy==="match"?match+"% match":skin.animated?"Animated":"Static"}</span></div>
                </div>
              )
            })}
          </div>
        </section>

        {/* RIGHT: Sticky live preview window */}
        <aside id="preview" className="xl:sticky xl:top-24 hairline-card p-5 grid gap-4">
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
                {community&&<a href={selectedSkin.author?.url} className="badge" target="_blank" rel="noreferrer">Community · MIT ↗</a>}
              </div>
              <p className="text-[13px] text-[var(--ink-soft)] max-w-[54ch]">
                {selectedSkin.description}
              </p>
            </div>
          </div>

          {!community&&<>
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

</>}
          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <PublishReadme username={profile.login} markdown={markdown} sample={profile.source==="sample"}/>
            <button type="button" onClick={copyMarkdown} className="btn-secondary text-[13px]">
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--git-add)]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy README"}
            </button>
            <button type="button" onClick={downloadMarkdown} className="btn-secondary text-[13px]">
              <Download className="w-3.5 h-3.5" />
              Markdown
            </button>
          </div>

          <div className="svgActions">
          <a download={isLocal?"card-1.svg":profile.login+"-"+selectedSkin.slug+".svg"} href={svgUrl}><Download size={15}/> Save SVG</a>
          <button onClick={async()=>{const embed=`![${selectedSkin.name}](${isLocal?"gitfaces/card-1.svg":baseUrl+svgUrl})`;try{await navigator.clipboard.writeText(embed);setSnippet(true);setTimeout(()=>setSnippet(false),1800)}catch{window.prompt("Copy image Markdown",embed)}}}>{snippet?"Copied ✓":"Copy image embed"}</button>
          </div>
          {isLocal&&<small className="exportHint">Markdown uses relative paths. Upload the gitfaces folder from Publish on GitHub → Download ZIP.</small>}
          {/* README preview */}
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
                    src={svgUrl+(motion?"":"&still=1")}
                    alt={`${profile.name} live README card`}
                    className="w-full rounded-[6px] border border-[#2B313A]"
                  />

                  <h3 className="text-xl">About</h3>
                  <p>{profile.bio||profile.name}</p>
                  <p className="text-sm">{profile.publicRepos} repositories · {profile.totalStars} stars · {profile.contributions.total} contributions · {profile.contributions.bestStreak}d best streak</p>
                  {extraSections.length>0&&<p>Currently building · {profile.repos[0]?.name||"Exploring new projects"}</p>}
                  <h3 className="text-xl">Selected repositories</h3>
                  {layout==="cards"?<img src={`/api/widget/spotlight/${profile.login}.svg?palette=${palette}&accent=${accent}${profile.source==="sample"?"&mode=sample":""}`} alt="Project cards"/>:
                  profile.repos.slice(0,5).map(r=><a key={r.name} href={r.url} target="_blank" rel="noreferrer" className="repoRow"><strong>{r.name}</strong>{layout==="table"&&<small>{r.language} · ★ {r.stars}</small>}<span>{r.description}</span></a>)}
                  {includeDiagram&&<p>@{profile.login} → Build → {profile.publicRepos} repositories → {profile.totalStars} stars</p>}
                </div>
              ):<pre className="whitespace-pre-wrap break-words text-xs">{code}</pre>}
            </div>
          </div>
          <div className="configRepo"><strong>Repository layout</strong>
           <div className="tabs">{(["table","list","cards"] as const).map(id=><button key={id} aria-pressed={layout===id} onClick={()=>setLayout(id)}>{id}</button>)}</div>
          </div>
          <div className="configRepo">
          <label><input type="checkbox" checked={includeDiagram} onChange={e=>setIncludeDiagram(e.target.checked)}/> Workflow diagram</label>
          <label><input type="checkbox" checked={!!extraSections.length} onChange={e=>setExtraSections(e.target.checked?["currently-building"]:[])}/> Currently building</label>
          </div>
        </aside>
      </div>
    </div>
  )
}
