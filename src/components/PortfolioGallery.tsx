"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bookmark, Heart, Search } from "lucide-react";
import { PORTFOLIO_SKINS } from "@/lib/skin-catalog";

const STYLES = ["All styles", "3D", "Creative", "Technical", "Editorial", "Product", "Recruiter"] as const;

export function PortfolioGallery({ initialUsername = "" }: { initialUsername?: string }) {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<"all" | "free" | "pro">("all");
  const [style, setStyle] = useState<string>("All styles");
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PORTFOLIO_SKINS.filter((s) => {
      if (tier !== "all" && s.tier !== tier) return false;
      if (style !== "All styles" && s.style !== style) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.author.handle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, style, tier]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 pb-16">
      <div className="pb-8 border-b border-[var(--hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="grid gap-2 max-w-[620px]">
          <span className="micro-label text-[var(--accent)]">Portfolio Systems</span>
          <h1 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.06]">
            Your GitHub, as a live website.
          </h1>
          <p className="text-[15px] text-[var(--ink-soft)]">
            Choose a portfolio system, personalize the copy for your goal, and publish to one link or export as a static ZIP.
          </p>
        </div>
        <Link
          href={initialUsername ? `/portfolio/builder?u=${encodeURIComponent(initialUsername)}` : "/portfolio/builder"}
          className="btn-primary shrink-0"
        >
          Open builder wizard →
        </Link>
      </div>

      {/* Filters */}
      <div className="py-6 flex flex-col gap-4 border-b border-[var(--hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-[380px]">
            <Search className="w-4 h-4 text-[var(--ink-mute)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search systems…"
              className="w-full bg-white/75 border border-[var(--hairline)] rounded-[3px] py-2 pl-9 pr-3 text-[14px] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

          <div className="inline-flex border border-[var(--ink)] rounded-[3px] overflow-hidden text-[12px] font-mono">
            {(["all", "free", "pro"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTier(t)}
                className={`px-3 py-1.5 uppercase tracking-[0.06em] cursor-pointer ${
                  tier === t ? "bg-[var(--ink)] text-white" : "text-[var(--ink-soft)] hover:bg-black/5"
                }`}
              >
                {t === "all" ? "All templates" : t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              className={`px-2.5 py-1 rounded-[2px] text-[11px] font-mono uppercase tracking-[0.05em] border cursor-pointer ${
                style === st
                  ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                  : "border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--ink)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 4-column grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-8">
        {items.map((tpl) => {
          const isLiked = liked.includes(tpl.slug);
          const isSaved = saved.includes(tpl.slug);
          const href = initialUsername
            ? `/portfolio/template/${tpl.slug}?u=${encodeURIComponent(initialUsername)}`
            : `/portfolio/template/${tpl.slug}`;
          return (
            <article
              key={tpl.slug}
              className="group hairline-card overflow-hidden flex flex-col hover:border-[var(--ink)] transition-colors"
            >
              <Link
                href={href}
                className="relative aspect-[16/11] p-5 flex flex-col justify-between border-b border-[var(--hairline)] overflow-hidden"
                style={{ backgroundColor: tpl.bgHex, color: tpl.fgHex }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-75">
                    {tpl.style}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: tpl.accentHex }}
                  />
                </div>
                <div>
                  <p className="text-[22px] font-semibold tracking-[-0.02em] leading-tight">
                    {tpl.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-65 mt-1">
                    {initialUsername ? `@${initialUsername}` : "@your-username"}
                  </p>
                </div>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute inset-0 bg-black/45 flex items-center justify-center">
                  <span className="bg-[#FBF6EC] text-[var(--ink)] px-3.5 py-2 rounded-[3px] text-[12px] font-mono uppercase tracking-[0.06em]">
                    Preview experience
                  </span>
                </span>
              </Link>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={href} className="text-[15px] font-medium hover:text-[var(--accent)]">
                      {tpl.name}
                    </Link>
                    <span className={`badge ${tpl.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                      {tpl.tier}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--ink-mute)] line-clamp-2">
                    {tpl.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--hairline)]">
                  <a
                    href={tpl.author.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-mono text-[var(--ink-mute)] hover:text-[var(--ink)] truncate"
                  >
                    Original by @{tpl.author.handle}
                  </a>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLiked((p) => (p.includes(tpl.slug) ? p.filter((x) => x !== tpl.slug) : [...p, tpl.slug]))
                      }
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label={`Like ${tpl.name}`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-[#D14B3B] text-[#D14B3B]" : ""}`} />
                      {tpl.likes + (isLiked ? 1 : 0)}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSaved((p) => (p.includes(tpl.slug) ? p.filter((x) => x !== tpl.slug) : [...p, tpl.slug]))
                      }
                      className="text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label={`Save ${tpl.name}`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current text-[var(--ink)]" : ""}`} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
