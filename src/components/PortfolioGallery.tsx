"use client";
import {useProfileName} from "./useProfileName"

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Heart, Search } from "lucide-react";
import { PORTFOLIO_SKINS } from "@/lib/skin-catalog";

import { PortfolioMiniPreview } from "./PortfolioMiniPreview";

const STYLES = [
  "All styles","Showcase","Motion",
  "3D",
  "Creative",
  "Technical",
  "Editorial",
  "Product",
  "Recruiter",
] as const;

export function PortfolioGallery({
  initialUsername:provided = "",
}: {
  initialUsername?: string;
}) {
  const savedLogin=useProfileName()
  const initialUsername=savedLogin||provided
  const [page,go]=useState(0);
  const [extra,more]=useState(0);
  const [sort,sortBy]=useState("Featured");
  function setPage(n:number){go(n);more(0)}
  const [search, setSearch] = useState("");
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
      if (style !== "All styles" && s.style !== style && !s.tags.includes(style)) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.style.toLowerCase().includes(q) || s.tags.some(tag=>tag.toLowerCase().includes(q))
        );
      }
      return true;
    }).sort((a,b)=>{
      if(sort==="A–Z")return a.name.localeCompare(b.name)
      if(sort==="Z–A")return b.name.localeCompare(a.name)
      if(sort==="Liked first")return Number(liked.includes(b.slug))-Number(liked.includes(a.slug))
      if(sort==="Saved first")return Number(saved.includes(b.slug))-Number(saved.includes(a.slug))
      return 0
    });
  }, [search, style, onlySaved, saved, sort, liked]);
  const last=Math.max(0,Math.ceil(items.length/9)-1);
  const current=Math.min(page,last);
  const end=Math.min(current+extra,last);
  const turn=(index:number)=>{
    setPage(index);
    document.getElementById("portfolioResults")?.scrollIntoView({block:"start"});
  };

  return (
    <div className="mx-auto max-w-[1380px] px-6 lg:px-10 pt-10 pb-14">
      <div className="pb-6 border-b border-[var(--hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="grid gap-3 max-w-[600px]">
          <span className="micro-label text-[var(--accent)]">
            Portfolio templates
          </span>
          <h1 className="text-[34px] sm:text-[44px] font-medium tracking-[-0.03em] leading-[1.06]">
            Build your portfolio
          </h1>
          <p className="text-[16px] text-[var(--ink-soft)] leading-[1.55]">
            Choose a layout for your repositories, edit your introduction and
            download the website as a ZIP. <Link href={"/inspiration?group=Portfolio&u="+encodeURIComponent(initialUsername)} className="underline">Browse design references ↗</Link> · <Link href="/learn/portfolio-tutorial" className="underline">Portfolio guide ↗</Link>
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
              onChange={(e) => {setPage(0);setSearch(e.target.value)}}
              placeholder="Search portfolios…"
              className="w-full bg-white/80 border border-[var(--hairline)] rounded-[4px] py-2.5 pl-9 pr-3 text-[14px] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="btn-secondary !py-1.5 !px-3 aria-pressed:!bg-black aria-pressed:!text-white"
            aria-pressed={onlySaved}
            onClick={() => {setPage(0);setOnlySaved(!onlySaved)}}
          >
            <Bookmark size={14} />
            Saved
          </button>
          {STYLES.map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={style===st} onClick={() => {setPage(0);setStyle(st)}}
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

      <div className="galleryLine"><label htmlFor="portfolio-sort">Sort by</label>
        <select id="portfolio-sort" value={sort} onChange={e=>{sortBy(e.target.value);setPage(0)}}>
          {["Featured","A–Z","Z–A","Liked first","Saved first"].map(label=><option key={label}>{label}</option>)}
        </select>
      <p id="portfolioResults" className="scroll-mt-24 pt-5 text-sm" role="status">{items.length} designs {last>0&&"· Page "+(current+1)+(end>current?"–"+(end+1):"")+" of "+(last+1)}</p></div>
      {!items.length&&<button className="emptyRoom" onClick={()=>{setPage(0);setSearch("");setOnlySaved(false);setStyle("All styles")}}>No portfolios found · Clear filters</button>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
        {items.slice(current*9,(end+1)*9).map((tpl) => {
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
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute pointer-events-none inset-0 bg-black/15 flex items-end pb-4 justify-center">
                  <span className="bg-[#FBF6EC] text-[#151515] px-4 py-2 rounded-[4px] text-[12px] font-mono uppercase tracking-[0.06em]">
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
                    <Link href={href}>View full website ↗</Link>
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
                      {isLiked ? "Liked":"Like"}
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
      {end<last&&<button className="loadDesigns" onClick={()=>more(extra+1)}>Load more portfolios ↓</button>}
      {last>0&&<nav className="pageTurns" aria-label="Portfolio pages" aria-busy={!ready}>
        <button disabled={!ready||!current} onClick={()=>turn(current-1)}>← Previous</button>
        <select aria-label="Portfolio page" value={end} onChange={e=>turn(Number(e.target.value))}>{Array.from({length:last+1},(_,n)=><option key={n} value={n}>Page {n+1} / {last+1}</option>)}</select>
        <button disabled={!ready||end===last} onClick={()=>turn(end+1)}>Next →</button>
      </nav>}
    </div>
  );
}
