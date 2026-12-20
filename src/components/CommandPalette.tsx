"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X, PanelsTopLeft, FileCode2, Wrench, Compass } from "lucide-react";
import { PORTFOLIO_SKINS, README_SKINS } from "@/lib/skin-catalog";

type CommandItem = {
  id: string;
  label: string;
  description: string;
  group: string;
  href: string;
};

const QUICK_ROUTES: CommandItem[] = [
  {id:"updates",label:"Automatic updates",description:"Set up daily GitHub Actions for your README",group:"Pages",href:"/learn/readme-tutorial"},
  {id:"cards",label:"Stats cards",description:"Components, contribution heatmap, snake, languages and SVGs",group:"Tools",href:"/tools/stats"},
  {id:"inspiration",label:"Inspiration",description:"Profiles, design galleries and templates",group:"Pages",href:"/inspiration"},
  {id:"import",label:"Import README",description:"Open an existing file or public repository",group:"Tools",href:"/builder?tab=import"},
  {id:"designer",label:"AI designer",description:"Compose a layout using your own OpenAI key",group:"Tools",href:"/builder?tab=ai"},
  { id: "r-templates", label: "README Templates", description: "Preview and pick a profile README design", group: "Pages", href: "/templates" },
  { id: "r-custom", label: "Custom Studio", description: "Mix, reorder, and edit custom blocks & widgets", group: "Pages", href: "/builder" },
  { id: "r-portfolio", label: "Portfolio Gallery", description: "Browse portfolio website templates", group: "Pages", href: "/portfolio" },
  { id: "r-wizard", label: "Portfolio Builder Wizard", description: "Build and export a static portfolio", group: "Pages", href: "/portfolio/builder" },
  { id: "r-wrapped", label: "GitHub Wrapped", description: "Your year on GitHub as a story", group: "Tools", href: "/tools/github-wrapped" },
  { id: "r-avatars", label: "Developer Avatars", description: "Profile pictures in every theme", group: "Tools", href: "/tools/avatars" },
  { id: "r-agent", label: "README Agent", description: "Ask for a README, watch it build live", group: "Tools", href: "/tools/readme-agent" },
  { id: "r-pricing", label: "Pricing", description: "See what is included", group: "Pages", href: "/#pricing" },
  { id: "r-signin", label: "My profile", description: "Save a public username on this device", group: "Pages", href: "/signin" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active,highlight]=useState(0)
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      setQuery("");highlight(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const readmeItems: CommandItem[] = README_SKINS.map((s) => ({
      id: `rs-${s.slug}`,
      label: s.name,
      description: s.description,
      group: "README designs",
      href: `/templates?skin=${s.slug}`,
    }));
    const portfolioItems: CommandItem[] = PORTFOLIO_SKINS.map((s) => ({
      id: `ps-${s.slug}`,
      label: s.name,
      description: s.description,
      group: "Portfolios",
      href: `/portfolio/template/${s.slug}`,
    }));
    return [...QUICK_ROUTES, ...readmeItems, ...portfolioItems];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems
      .filter(
        item=>q.split(/\s+/).every(word=>[item.label,item.description,item.group,item.href].join(" ").toLowerCase().includes(word)),
      )
      .sort((a,b)=>Number(b.label.toLowerCase().includes(q))-Number(a.label.toLowerCase().includes(q)))
      .slice(0, 30);
  }, [allItems, query]);


  function visit(href:string){
    if(href.startsWith("/builder"))window.open(href,"_blank","noopener")
    else router.push(href)
    onClose()
  }
  if (!open) return null;

  return (
    <div
      className="searchSheet fixed inset-0 z-50 bg-black/35 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search templates and pages"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[580px] bg-[#F3F0E8] border border-[#171914] rounded-[3px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--hairline)]">
          <Search className="w-4 h-4 text-[var(--ink-mute)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            onKeyDown={e=>{
              if(e.key==="Enter"&&filtered[active])visit(filtered[active].href)
              if((e.key==="ArrowDown"||e.key==="ArrowUp")&&filtered.length){
                e.preventDefault()
                const next=(active+(e.key==="ArrowDown"?1:-1)+filtered.length)%filtered.length
                highlight(next);document.getElementById("search-result-"+next)?.scrollIntoView({block:"nearest"})
              }
            }}
            value={query}
            onChange={(e) => {setQuery(e.target.value);highlight(0);document.querySelector(".searchSheet .thin-scroll")?.scrollTo(0,0)}}
            placeholder="Search README skins, portfolios, or tools…"
            className="w-full bg-transparent text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto thin-scroll p-2">
          {filtered.length === 0 ? (
            <p className="text-[14px] text-[var(--ink-mute)] p-4 text-center">
              No results for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((item,i) => (
              <button
                key={item.id} id={"search-result-"+i} data-selected={active===i}
                type="button"
                onClick={() => {
                  visit(item.href);
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left rounded-[3px] hover:bg-black/5 transition-colors cursor-pointer"
              >
                <span className="commandGlyph">{item.group==="Tools"?<Wrench/>:item.group==="Portfolios"?<PanelsTopLeft/>:item.group==="Pages"?<Compass/>:<FileCode2/>}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-medium text-[var(--ink)] truncate">
                      {item.label}
                    </span>
                    <span className="badge shrink-0">{item.group}</span>
                  </div>
                  <p className="text-[12px] text-[var(--ink-mute)] truncate mt-0.5">
                    {item.description}
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-mute)] shrink-0" />
              </button>
            ))
          )}
        </div>
        <footer>↑ ↓ Navigate &nbsp; · &nbsp; Enter to open &nbsp; · &nbsp; Esc to close</footer>
      </div>
    </div>
  );
}
