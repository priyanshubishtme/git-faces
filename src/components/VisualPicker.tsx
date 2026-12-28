"use client";
import {DesignThumbnail} from "./DesignThumbnail"
import { useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  FileText,
  PanelsTopLeft,
  X,
  LayoutGrid,
} from "lucide-react";
import { statsThemes } from "@/lib/stats-themes";
import { PORTFOLIO_SKINS,README_SKINS } from "@/lib/skin-catalog";
import { PortfolioMiniPreview } from "./PortfolioMiniPreview";
import { presets, type Design } from "@/lib/design";
import { profileLayouts } from "@/lib/profile-layouts";
import { cards } from "@/lib/chart-cards";
import { recipe } from "@/lib/collections";

export function StudioMode({
  portfolio = false,
  login,
}: {
  portfolio?: boolean;
  login: string;
}) {
  return (
    <nav className="studioMode" aria-label="Studio mode">
      <Link
        target={portfolio ? "_blank" : undefined}
        rel="noopener"
        aria-current={portfolio ? undefined : "page"}
        onClick={event=>{if(!portfolio)event.preventDefault()}}
        href={"/builder?u=" + login}
      >
        <FileText size={15} />
        README
      </Link>
      <Link
        target={!portfolio ? "_blank" : undefined}
        rel="noopener"
        aria-current={portfolio ? "page" : undefined}
        onClick={event=>{if(portfolio)event.preventDefault()}}
        href={"/portfolio/builder?template=violet-drift&u=" + login}
      >
        <PanelsTopLeft size={15} />
        Portfolio
      </Link>
    </nav>
  );
}
export function ColorPicker({
  theme,
  choose,
  match = false,
}: {
  theme: string;
  choose: (name: string) => void;
  match?: boolean;
}) {
  const [query, search] = useState("");
  const [more, expand] = useState(false);
  const list = Array.from(
    new Set([
      theme,
      "tokyonight",
      "dracula",
      "radical",
      "nord",
      "gruvbox",
      "default",
      "synthwave",
      "merko",
      ...Object.keys(statsThemes),
    ]),
  ).filter((k) => k && k.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="visualColors">
      <div>
        Card palette{" "}
        {match && (
          <button onClick={() => choose("")} aria-pressed={!theme}>
            Match banner
          </button>
        )}
      </div>
      {more && (
        <input
          aria-label="Search palettes"
          placeholder="Find a palette"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      <div>
        {list.slice(0, more ? list.length : 6).map((k) => (
          <button
            key={k}
            aria-pressed={theme === k}
            aria-label={k}
            title={k}
            onClick={() => choose(k)}
          >
            <span style={{ background: statsThemes[k][0] }}>
              {statsThemes[k].slice(1).map((color, i) => (
                <i key={i} style={{ background: color }} />
              ))}
            </span>
            <small>{k.replaceAll("_", " ")}</small>
          </button>
        ))}
      </div>
      {!list.length && <p>No matching palettes.</p>}
      <button
        onClick={() => {
          search("");
          expand(!more);
        }}
      >
        {more ? "Show fewer" : "All palettes"} <ChevronDown size={14} />
      </button>
    </div>
  );
}
export function LayoutPicker({
  login,
  apply,
  current,
}: {
  login: string;
  apply: (d: Design) => void;
  current: string;
}) {
  const [query, search] = useState("");
  const [limit,more]=useState(8);
  const [collection,choose]=useState("Showcase");
  const gallery=(collection==="Presets"?[]:README_SKINS.filter(s=>collection==="All designs"||s.tags.includes("Showcase"))).map(s=>{
   const r=recipe(s.slug)
   return {name:s.name,hero:s.slug,palette:s.previewTheme,accent:r.accent,format:r.layout,blocks:r.sections as Design["blocks"],role:"",phrase:""}
  });
  const items = (collection==="Presets"?[...presets,...profileLayouts.map(row=>row.layout)]:gallery).filter(
    (d) =>
      [d.name, ...d.blocks]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <input
        type="search"
        aria-label="Search layouts"
        placeholder="Search designs or components…"
        value={query}
        onChange={e=>{search(e.target.value);more(8)}}
      />
      <div className="studioFilter">{["Showcase","All designs","Presets"].map(label=><button key={label} aria-pressed={label===collection} onClick={()=>{choose(label);more(8);search("")}}>{label}</button>)}</div>
      <div className="studioLayouts">
        {items.slice(0,limit).map((d) => (
          <button
            key={d.name}
            onClick={() => apply(d)}
            aria-pressed={d.name === current}
          >
            <DesignThumbnail
              src={
                "/api/skin/" +
                d.hero +
                "/" +
                login +
                ".svg?palette=" +
                d.palette +
                "&accent=" +
                d.accent +
                "&still=1"
              }
            />
            <strong>
              {d.name}
              {current === d.name && <Check size={15} />}
            </strong>
            <small>
              {d.blocks
                .filter((k) => k !== "hero")
                .slice(0, 3)
                .map(
                  (k) =>
                    (
                      ({
                        repos: "projects",
                        ring: "languages",
                        pin: "pinned repo",
                      }) as Record<string, string>
                    )[k] || k,
                )
                .join(" · ")}
            </small>
          </button>
        ))}
      </div>
      {items.length>limit&&<button className="studioMore" onClick={()=>more(limit+8)}>More designs · {items.length-limit} left</button>}
      {!items.length && <p>No matching layouts.</p>}
    </>
  );
}
export function SectionArt({
  id,
  user,
  hero,
  palette,
  accent,
  theme,
}: {
  id: string;
  user: string;
  hero: string;
  palette: string;
  accent: string;
  theme: string;
}) {
  const kind =
    id === "hero"
      ? "skin/" + hero
      : id === "insight"
        ? "skin/insight-" + recipe(hero).type
        : Object.hasOwn(cards, id)
          ? "widget/" + id
          : "";
  if (kind)
    return (
      <img
        loading="lazy"
        alt=""
        src={
          "/api/" +
          kind +
          "/" +
          user +
          ".svg?palette=" +
          palette +
          "&accent=" +
          accent +
          "&still=1" +
          (theme && kind.startsWith("widget") ? "&theme=" + theme : "")
        }
      />
    );
  const example: Record<string, string> = {
    skills: "TS   JS   CSS   PY",
    social: "↗  Website    @  Email",
    diagram: "Branch  →  Review  →  Merge",
    about: "Hello, I’m @" + user,
    whoami: "const developer = { … }",
    faq: "▸  More about me",
    imported: "↓  README.md",
    note: "#  Your story",
    focus: "◉  Current project",
    repos: "⑂  Featured work      ★",
  };
  return (
    <span className={"sectionDrawing " + id}>
      {example[id]}
      <i />
      <i />
    </span>
  );
}
export function PortfolioPicker({
  login,
  slug,
  choose,
}: {
  login: string;
  slug: string;
  choose: (slug: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState("");
  const [limit,show]=useState(9);
  const items = PORTFOLIO_SKINS.filter((t) =>
    [t.name, t.style, ...t.tags]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <button
        className="switchSite"
        onClick={() => dialog.current?.showModal()}
      >
        <LayoutGrid size={16} />
        Change design
        <ChevronDown size={15} />
      </button>
      <dialog
        className="portfolioChooser"
        aria-label="Portfolio designs"
        ref={dialog}
      >
        <header>
          <strong>Portfolio designs</strong>
          <input
            type="search"
            aria-label="Filter portfolios"
            placeholder="Search or try 3D"
            value={query}
            onChange={(e) => {show(9);search(e.target.value)}}
          />
          <button
            aria-label="Close designs"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
        </header>
        <div>
          {items.slice(0,limit).map((t) => (
            <button
              key={t.slug}
              aria-pressed={t.slug === slug}
              onClick={() => {
                choose(t.slug);
                dialog.current?.close();
              }}
            >
              <span>
                <PortfolioMiniPreview skin={t} username={login} />
              </span>
              <b>{t.name}</b>
              <small>{t.style}</small>
            </button>
          ))}
        </div>
        {items.length>limit&&<button type="button" className="btn-secondary" onClick={()=>show(limit+9)}>Show more designs ({items.length-limit} left)</button>}
        {!items.length && <p>No matching designs.</p>}
      </dialog>
    </>
  );
}
