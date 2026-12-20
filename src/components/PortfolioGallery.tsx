"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Heart, Search } from "lucide-react";
import { PORTFOLIO_SKINS } from "@/lib/skin-catalog";
import { PortfolioMiniPreview } from "./PortfolioMiniPreview";

const STYLES = [
  "All styles",
  "3D",
  "Creative",
  "Technical",
  "Editorial",
  "Product",
  "Recruiter",
] as const;

export function PortfolioGallery({
  initialUsername = "",
}: {
  initialUsername?: string;
}) {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<"all" | "free" | "pro">("all");
  const [style, setStyle] = useState<string>("All styles");
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);

  const [ready, setReady] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem("gitfaces_portfolios") || "{}",
      );
      if (Array.isArray(data.liked)) setLiked(data.liked);
      if (Array.isArray(data.saved)) setSaved(data.saved);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          "gitfaces_portfolios",
          JSON.stringify({ liked, saved }),
        );
      } catch {}
  }, [ready, liked, saved]);
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PORTFOLIO_SKINS.filter((s) => {
      if (onlySaved && !saved.includes(s.slug)) return false;
      if (tier !== "all" && s.tier !== tier) return false;
      if (style !== "All styles" && s.style !== style) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.style.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, style, tier, onlySaved, saved]);

  return (
    <div className="mx-auto max-w-[1380px] px-6 lg:px-10 pt-28 pb-20">
      <div className="pb-10 border-b border-[var(--hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="grid gap-3 max-w-[600px]">
          <span className="micro-label text-[var(--accent)]">
            Portfolio templates
          </span>
          <h1 className="text-[34px] sm:text-[44px] font-medium tracking-[-0.03em] leading-[1.06]">
            Build your portfolio
          </h1>
          <p className="text-[16px] text-[var(--ink-soft)] leading-[1.55]">
            Choose a layout for your repositories, edit your introduction and
            download the website as a ZIP.
          </p>
        </div>
        <Link
          href={
            initialUsername
              ? `/portfolio/builder?u=${encodeURIComponent(initialUsername)}`
              : "/portfolio/builder"
          }
          className="btn-primary shrink-0"
        >
          Open builder →
        </Link>
      </div>

      {/* Filters */}
      <div className="py-6 flex flex-col gap-4 border-b border-[var(--hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-[380px]">
            <Search className="w-4 h-4 text-[var(--ink-mute)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search portfolio systems…"
              className="w-full bg-white/80 border border-[var(--hairline)] rounded-[4px] py-2.5 pl-9 pr-3 text-[14px] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

          <div className="inline-flex border border-[var(--ink)] rounded-[4px] overflow-hidden text-[12px] font-mono">
            {(["all", "free", "pro"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTier(t)}
                className={`px-4 py-2 uppercase tracking-[0.06em] cursor-pointer ${
                  tier === t
                    ? "bg-[var(--ink)] text-white"
                    : "text-[var(--ink-soft)] hover:bg-black/5"
                }`}
              >
                {t === "all" ? "All" : t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="btn-secondary !py-1.5 !px-3 aria-pressed:!bg-black aria-pressed:!text-white"
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved(!onlySaved)}
          >
            <Bookmark size={14} />
            Saved
          </button>
          {STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              className={`px-3 py-1.5 rounded-[3px] text-[11px] font-mono uppercase tracking-[0.05em] border cursor-pointer ${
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

      {/* Spacious 3-column grid of REAL miniature websites */}
      {items.length === 0 && (
        <p className="py-10">
          No matching portfolios. Try clearing your search or filters.
        </p>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-10">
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
                className="relative aspect-[16/12] border-b border-[var(--hairline)] overflow-hidden block"
              >
                <PortfolioMiniPreview
                  skin={tpl}
                  username={initialUsername || "octocat"}
                />
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="bg-[#FBF6EC] text-[var(--ink)] px-4 py-2 rounded-[4px] text-[12px] font-mono uppercase tracking-[0.06em]">
                    Preview template →
                  </span>
                </span>
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={href}
                      className="text-[17px] font-medium hover:text-[var(--accent)]"
                    >
                      {tpl.name}
                    </Link>
                    <span
                      className={`badge ${tpl.tier === "pro" ? "badge-pro" : "badge-free"}`}
                    >
                      {tpl.tier}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--ink-mute)] leading-[1.45]">
                    {tpl.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--hairline)]">
                  <span className="text-[11px] font-mono text-[var(--ink-mute)]">
                    {tpl.style} system
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLiked((p) =>
                          p.includes(tpl.slug)
                            ? p.filter((x) => x !== tpl.slug)
                            : [...p, tpl.slug],
                        )
                      }
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label={`Like ${tpl.name}`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isLiked ? "fill-[#D14B3B] text-[#D14B3B]" : ""}`}
                      />
                      {tpl.likes + (isLiked ? 1 : 0)}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSaved((p) =>
                          p.includes(tpl.slug)
                            ? p.filter((x) => x !== tpl.slug)
                            : [...p, tpl.slug],
                        )
                      }
                      className="text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label={`Save ${tpl.name}`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isSaved ? "fill-current text-[var(--ink)]" : ""}`}
                      />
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
