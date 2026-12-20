"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { LayoutDashboard,ChartPie,Pin,CalendarDays,ChartColumn,Languages,Flame,Route,Activity,Grid3X3,PanelsTopLeft,Trophy,TextCursor, Copy, Download, ArrowUpRight } from "lucide-react";
import { cards, type CardId } from "@/lib/chart-cards";
import { statsThemes } from "@/lib/stats-themes";
import {LiveProfile,syncProfile} from "@/components/LiveProfile";
import { sanitizeUsername } from "@/lib/utils";
import type { ProfileData } from "@/lib/types";
import { PublishReadme } from "./PublishReadme";

const cardIcons={overview:LayoutDashboard,ring:ChartPie,pin:Pin,rhythm:CalendarDays,stats:ChartColumn,languages:Languages,streak:Flame,snake:Route,pulse:Activity,heatmap:Grid3X3,spotlight:PanelsTopLeft,trophies:Trophy,typing:TextCursor}
const themes = Object.keys(statsThemes);
const featured = [
  "tokyonight",
  "radical",
  "dracula",
  "default",
  "gruvbox",
  "nord",
  "merko",
  "synthwave",
];
type Props={ initial: string; card: string }
export function StatsLab(props:Props){
return <LiveProfile username={props.initial}>{data=><Workbench key={data.login} {...props} data={data}/>}</LiveProfile>
}
function Workbench({data, initial, card }: Props & {data:ProfileData}) {
  const [id, choose] = useState<CardId>(
    Object.hasOwn(cards, card) ? (card as CardId) : "overview",
  );
  const [name, input] = useState(sanitizeUsername(initial||data.login));
  const [requested, load] = useState("");
  const [profile, set] = useState<ProfileData>(data);
  const [theme, pick] = useState("tokyonight");
  const [repo, pin] = useState("");
  const [phrase, type] = useState("Hello, I build things for the web.");
  const [origin, base] = useState("");
  const [busy, loading] = useState(!!requested);
  const [error, fail] = useState("");
  const [copied, notify] = useState("");
  const [svgCode,viewCode]=useState("")
  const [broken, mark] = useState("");
  useEffect(() => {
    base(location.origin);
    if (!requested) return;
    const controller = new AbortController();
    loading(true);
    fail("");
    fetch("/api/github/" + requested, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!controller.signal.aborted) {
          set(data);syncProfile(data.login);
          pin("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          fail(
            "Could not load that GitHub profile. The previous preview is still shown.",
          );
          load("");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) loading(false);
      });
    return () => controller.abort();
  }, [requested]);

  const user = profile.login;
  function endpoint(key: CardId) {
    const query = new URLSearchParams({ theme });
    
    if (key === "pin" && repo) query.set("repo", repo);
    if (key === "typing") query.set("text", phrase);
    return `/api/widget/${key}/${user}.svg?${query}`;
  }
  const url = endpoint(id);
  const md = `<img src="${origin + url}" alt="${cards[id][0]} for @${user}" />`;
  const local = "![" + cards[id][0] + "](./" + id + ".svg)";
  async function inspectSvg(){
    try{
      const res=await fetch(url)
      if(!res.ok)throw Error()
      const source=await res.text()
      viewCode(source)
      await copy(source)
    }catch{mark(url)}
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(value);
      setTimeout(() => notify(""), 1600);
    } catch {
      window.prompt("Copy this text", value);
    }
  }
  return (
    <div className="lab">
      <div className="labTitle">
        <div>
          <span className="micro-label">
            README components / {Object.keys(cards).length} designs
          </span>
          <h1>
            Stats cards<span>.</span>
          </h1>
          <p>Choose a card, match your colors and take it into your README.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const u = sanitizeUsername(name);
            if (u) load(u);
          }}
        >
          <span>@</span>
          <input
            required
            placeholder="GitHub username"
            aria-label="GitHub username"
            value={name}
            onChange={(e) => input(e.target.value)}
          />
          <button className="btn-primary" disabled={busy}>
            {busy ? "Loading…" : "Load profile"}
          </button>
        </form>
      </div>
      {error && <p role="alert">{error}</p>}
      <nav className="componentBar" aria-label="Choose a component">
        {(Object.keys(cards) as CardId[]).map(k=>{
          const Icon=cardIcons[k]
          return <button key={k} aria-pressed={id===k} onClick={()=>choose(k)} title={cards[k][1]}><Icon size={17}/>{cards[k][0]}</button>
        })}
      </nav>
      <div className="labGrid">
        <div>
          <div className="labStage">
            <div>
              <b>{cards[id][0]}</b>
              <span>
                {"GitHub"}{" "}
                / @{user}
              </span>
            </div>
            {broken === url ? (
              <p role="alert">
                Could not render this card. <button onClick={()=>mark("")}>Retry</button>
              </p>
            ) : (
              <img
                key={url}
                src={url}
                alt={cards[id][0]}
                onError={() => mark(url)}
              />
            )}
            <p>{cards[id][1]}</p>
          </div>
          <div className="labActions">
            {broken !== url && (
              <a className="btn-primary" download={id + ".svg"} href={url}>
                <Download size={16} />
                Download SVG
              </a>
            )}
            <button className="btn-secondary" onClick={() => copy(local)}>
              <Copy size={16} />
              {copied === local ? "Copied" : "Copy Markdown"}
            </button>
            <button className="btn-secondary" onClick={inspectSvg}>{copied&&copied===svgCode?"Copied":"Copy SVG code"}</button>
            <PublishReadme username={user} markdown={md} label="Export ZIP" />
          </div>
          <div className="workflowHelp">
           <strong>Keep this card up to date</strong>
           <p>Choose Export ZIP with daily updates to get this card, its renderer and the GitHub Actions workflow. Add all folders to your profile repository once.</p>
           <a href="/api/refresh-kit?file=workflow" download="gitfaces.yml">Download workflow (.yml) ↓</a>
           <small>Requires the matching gitfaces folder from the ZIP. Put the file in .github/workflows/.</small>
          </div>
          <div className="labCode">
            <b>README.md</b>
            <code>{local}</code>
            <p>
              Save <strong>{id}.svg</strong> beside README.md. This snapshot
              works without a server. Download again to refresh the data.
            </p>
            <details>
              <summary>Inspect SVG API</summary>
              <code>GET {origin + url}</code>
              <div className="flex gap-4">
                <a href={url} target="_blank" rel="noreferrer">
                  View SVG ↗
                </a>
                <button onClick={() => copy(origin + url)}>
                  {copied === origin + url ? "Copied" : "Copy URL"}
                </button>
              </div>
              <p>
                Returns image/svg+xml. Local URLs only work on this machine.
                GitHub data is cached for an hour. Languages count public repositories by primary language. Activity comes from GitHub’s calendar.
              </p>
            </details>
          </div>
        </div>
        <aside>
          <label>
            Component
            <select
              value={id}
              onChange={(e) => choose(e.target.value as CardId)}
            >
              {Object.entries(cards).map(([k, [title]]) => (
                <option key={k} value={k}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          {id === "pin" && (
            <label>
              Repository
              <select
                value={repo || profile.repos[0]?.name || ""}
                onChange={(e) => pin(e.target.value)}
              >
                {profile.repos.map((r) => (
                  <option key={r.name}>{r.name}</option>
                ))}
              </select>
            </label>
          )}
          {id === "typing" && (
            <label>
              Introduction
              <input
                value={phrase}
                maxLength={60}
                onChange={(e) => type(e.target.value)}
              />
            </label>
          )}
          <label>
            Theme · {themes.length} palettes
            <select value={theme} onChange={(e) => pick(e.target.value)}>
              {themes.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <div className="swatches">
            {featured.map((k) => (
              <button
                title={k}
                aria-label={k}
                aria-pressed={k === theme}
                key={k}
                style={{ background: statsThemes[k][0] }}
                onClick={() => pick(k)}
              >
                {statsThemes[k].slice(1).map((c, i) => (
                  <i key={i} style={{ background: c }} />
                ))}
              </button>
            ))}
          </div>
          <p>
            Colors from{" "}
            <a
              href="https://github.com/anuraghazra/github-readme-stats/tree/master/themes"
              target="_blank"
              rel="noreferrer"
            >
              GitHub Readme Stats ↗
            </a>
            . GitFaces renders the artwork.
          </p>
          <Link
            className="btn-secondary" target="_blank" rel="noopener"
            href={
              "/builder?" +
              new URLSearchParams({
                widget: id,
                theme,
                u:user,
                ...(id === "pin" ? { repo } : {}),
                ...(id === "typing" ? { phrase } : {}),
              })
            }
          >
            Open in Custom Studio <ArrowUpRight size={16} />
          </Link>
        </aside>
      </div>
      <details className="cardBrowser" open><summary>Browse all {Object.keys(cards).length} components</summary><div className="labTitle">
        <h2>All components</h2>
        <Link href="/inspiration">Explore sources ↗</Link>
      </div>
      <div className="sampleCards">
        {(Object.keys(cards) as CardId[]).map((k) => (
          <button
            key={k}
            aria-pressed={k === id}
            onClick={() => {
              choose(k);
              window.scrollTo(0, 0);
            }}
          >
            <div>
              <img loading="lazy" src={endpoint(k)} alt="" />
            </div>
            <b>{cards[k][0]}</b>
            <p>{cards[k][1]}</p>
          </button>
        ))}
      </div></details>
    </div>
  );
}
