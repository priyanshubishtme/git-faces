"use client";
import {DesignThumbnail} from "./DesignThumbnail";
import {GifButton} from "./GifButton";
import Link from "next/link";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Bookmark,
  Search,
  Check,
  SlidersHorizontal,
  ChevronDown,
  Copy,
  ArrowRight,
  Download,
  Play,
  Pause,
  LayoutGrid,
  Sparkles,
} from "lucide-react";

import { useProfileName } from "./useProfileName";
import { useAccess } from "./Access";
import { ReadmePreview } from "./ReadmePreview";
import { ProjectOptions } from "./ProjectOptions";
import { PublishReadme } from "./PublishReadme";
import { recipe } from "@/lib/collections";
import {
  getReadmeSkin,
  README_SKINS,
  rankSimilarToReadme,
  computeMatchScore,
} from "@/lib/skin-catalog";
import { buildReadmeMarkdown } from "@/lib/readme-markdown";
import { exportCode } from "@/lib/portable";
import {
  ACCENT_TOKENS,
  PALETTE_LABELS,
  type ProfileData,
  type PaletteId,
  type AccentId,
} from "@/lib/types";
import type { Layout } from "@/lib/projects";

const filters = [
  "All",
  "Showcase",
  "Animated",
  "Static",
  "Creative",
  "Technical",
  "Hiring",
  "Community",
  "Open source",
  "Saved",
];
const labels = {
  rover:"Rover patrol",moth:"Pixel moth",skyline:"Activity skyline",delta:"Weekly change",dispatch:"Project dispatch",compare:"Project balance",calendar:"Monthly activity",current:"Profile signal",
  skills:"Skills",social:"Contact",
  hero: "Banner",
  about: "About",
  cadence:"Four-week pace",reach:"Repository reach",
  insight: "Activity panel",
  stats: "Stats", streak: "Streak", ring: "Language wheel", rhythm: "Weekly activity",
  overview: "Dashboard", pin: "Repository pin", pulse: "Activity pulse",
  trophies: "Milestones", spotlight: "Project cards",
  languages: "Languages",
  repos: "Projects",
  focus: "Currently building",
  snake: "Snake",
  heatmap: "Heatmap",
  diagram: "Workflow",
};
const palettes: Record<PaletteId, string> = {
  dark: "#141824",
  light: "#fff",
  terminal: "#0d3723",
  jewel: "#492575",
  warm: "#f4dabb",
};

export function TemplatesBuilder({
  initialUsername,
  initialSkinSlug,
}: {
  initialUsername?: string;
  initialSkinSlug?: string;
}) {
  const remembered=useProfileName()
  const [profile,set]=useState<ProfileData>()
  const [entered,change]=useState("")
  const [attempt,retry]=useState(0)
  const [error,fail]=useState("")
  const {session:viewer}=useAccess()
  const name=viewer?.login||entered||initialUsername||remembered
  const slug=getReadmeSkin(initialSkinSlug||"")?.slug||"afterglow"
  useEffect(()=>{
    const abort=new AbortController()
    fail("")
    fetch("/api/github/"+encodeURIComponent(name||"octocat"),{signal:abort.signal}).then(async r=>{
      const data=await r.json()
      if(!r.ok)throw Error(data.error||"Unable to load this profile.")
      if(!abort.signal.aborted)set(data)
    }).catch(e=>{if(!abort.signal.aborted)fail(e.message)})
    return ()=>abort.abort()
  },[name,attempt])
  if(error)return <div className="accessLanding wrap"><p role="alert">{error}</p><button className="btn-primary" onClick={()=>retry(n=>n+1)}>Retry</button>{viewer?.account?<a href="/signin">Check your linked profile</a>:<button className="btn-secondary" onClick={()=>{change("octocat");retry(n=>n+1)}}>Open demo</button>}</div>
  if(!profile)return <div className="accessLanding wrap" role="status">Loading public GitHub projects…</div>
  return <Workbench key={slug} profile={profile} demo={!name||profile.login.toLowerCase()!==name.toLowerCase()} load={change} initial={slug}/>
}
function Workbench({
  profile,
  demo,
  initial,
  load,
}: {
  profile: ProfileData;
  demo: boolean;
  initial: string;
  load: (s: string) => void;
}) {
  const { session, ask } = useAccess();
  const [slug, pick] = useState(initial);
  const [palette, tint] = useState<PaletteId>(
    getReadmeSkin(initial)!.previewTheme,
  );
  const [accent, color] = useState<AccentId>(recipe(initial).accent);
  const [sections, include] = useState<string[]>(recipe(initial).sections);
  const [layout, arrange] = useState<Layout>(recipe(initial).layout);
  const [selected, select] = useState<string[]>([]);
  const [search, find] = useState("");
  const [tone,setTone]=useState("");
  const [filter, narrow] = useState("All");
  const [sort, order] = useState("Featured");
  const [start,go]=useState(0)
  const [extra,more]=useState(0)
  function pageTo(n:number){go(n);more(0)}
  const [tab, view] = useState("Preview");
  const [settings, configure] = useState(false);
  const [playing, animate] = useState(true);
  const [saved, save] = useState<string[]>([]);
  const [notice, report] = useState("");
  const [busy, wait] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const skin = getReadmeSkin(slug)!;
  const origin = typeof window === "undefined" ? "" : location.origin;
  const md = buildReadmeMarkdown({
    profile,
    slug,
    palette,
    accent,
    sections,
    baseUrl: origin,
    layout,
    selected,
  });
  const code = exportCode(md, origin);
  const studio =
    "/builder?" +
    new URLSearchParams({
      skin: slug,
      palette,
      accent,
      format: layout,
      sections: sections.join(","),
      projects: selected.join(","),
      u: demo ? "" : profile.login,
    });
  useEffect(() => {
    animate(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      const list = JSON.parse(
        localStorage.getItem("gitfaces_saved_readme") || "[]",
      );
      if (Array.isArray(list)) save(list);
    } catch {}
  }, []);
  const skins = useMemo(() => {
    const matches = rankSimilarToReadme(
      profile.currentReadme || profile.bio || "",
    );
    const score = (s: typeof skin) =>
      computeMatchScore(s, profile) + (matches[s.slug] || 0);
    return README_SKINS.filter(
      (s) =>
        (!tone || s.previewTheme===tone) &&
        (filter === "All" ||
          (filter === "Saved"
            ? saved.includes(s.slug)
            : filter === "Animated"
              ? s.animated
              : filter === "Static"
                ? !s.animated
                : s.tags.includes(filter))) &&
        search
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((q) =>
            [s.name, s.description, ...s.tags]
              .join(" ")
              .toLowerCase()
              .includes(q),
          ),
    ).sort((a, b) =>
      sort === "A–Z"
        ? a.name.localeCompare(b.name)
        : sort === "Best match"
          ? score(b) - score(a)
          : b.featuredScore - a.featuredScore,
    );
  }, [filter, search, sort, saved, profile,tone]);
  const pages=Math.ceil(skins.length/6)
  const page=Math.max(0,Math.min(start,pages-1))
  const end=Math.min(page+extra,pages-1)
  function turnPage(n:number){
    pageTo(n)
    document.querySelector(".designWall")?.scrollIntoView({block:"start"})
  }
  function choose(id: string) {
    const next = getReadmeSkin(id)!;
    if (slug !== id) {
      pick(id);
      tint(next.previewTheme);
      color(recipe(id).accent);
      include(recipe(id).sections);
      arrange(recipe(id).layout);
    }
    configure(false);
    view("Preview");
    const url = new URL(location.href);
    url.searchParams.set("skin", id);
    history.replaceState(null, "", url);
    preview.current?.scrollTo(0, 0);
    if (innerWidth <= 960 || (document.getElementById("preview")?.getBoundingClientRect().top??0)<0)
      document.getElementById("preview")?.scrollIntoView({ block: "start" });
  }
  function bookmark() {
    const list = saved.includes(slug)
      ? saved.filter((v) => v !== slug)
      : [...saved, slug];
    try {
      localStorage.setItem("gitfaces_saved_readme", JSON.stringify(list));
      save(list);
    } catch {
      report("Browser storage unavailable");
    }
  }
  function guard(action: () => void) {
    if(demo){ask("login",()=>report("Your template is ready. Review your profile before exporting."));return}
    if (session?.account) action();
    else ask("login", action);
  }
  function toggle(id: string) {
    include((old) =>
      old.includes(id)
        ? old.filter((s) => s !== id)
        : id === "hero"
          ? [id, ...old]
          : [...old, id],
    );
    view("Preview");
  }
  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const login = String(new FormData(e.currentTarget).get("u"))
      .trim()
      .replace(/^@/, "");
    if (!/^[a-z0-9-]{1,39}$/i.test(login)) {
      report("Check the GitHub username.");
      return;
    }
    wait(true);
    report("");
    try {
      const r = await fetch("/api/github/" + login);
      const p = await r.json();
      if (!r.ok) throw Error(p.error || "Couldn’t find that GitHub account.");
      load(p.login);
      select([]);
      const url = new URL(location.href);
      url.searchParams.set("u", p.login);
      history.replaceState(null, "", url);
    } catch (err) {
      report(err instanceof Error ? err.message : "Try again later.");
    } finally {
      wait(false);
    }
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code], { type: "text/markdown" }));
    a.download = "README.md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <div className="readmeRoom">
      <div className="roomHead">
        <div>
          <h1>README templates</h1>
          <p>
            {demo
              ? "Live demo with @octocat. Try your own public profile."
              : "Previewing @" +
                profile.login +
                " · " +
                profile.publicRepos +
                " repositories · " +
                profile.totalStars.toLocaleString() +
                " stars"}
          </p>
        </div>
        {session?.account?<Link href="/signin" className="btn-secondary">@{session.login} · My profile</Link>:<form onSubmit={check}>
          <span>@</span>
          <input
            name="u"
            aria-label="GitHub username"
            placeholder="GitHub username"
            key={profile.login}
            defaultValue={demo ? "" : profile.login}
            required
          />
          <button disabled={busy}>
            {busy ? "Loading…" : "Preview profile"}
          </button>
        </form>}
      </div>
      {notice && (
        <div role="status" onClick={() => report("")}>
          {notice}
        </div>
      )}
      <div className="roomGrid">
        <aside id="catalog" ref={gallery}>
          <div className="roomLine">
            <strong>
              Designs{" "}
              <small>
                {skins.length} / {README_SKINS.length}
              </small>
            </strong>
            <select
              aria-label="Sort templates"
              value={sort}
              onChange={(e) => {order(e.target.value);pageTo(0)}}
            >
              {["Featured", "A–Z", "Best match"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <label className="roomSearch">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search designs"
              value={search}
              onChange={(e) => {find(e.target.value);pageTo(0)}}
            />
          </label>
          <div className="roomFilters">
            {filters.map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => {
                  narrow(f);pageTo(0);
                  gallery.current?.scrollTo(0, 0);
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="designTones" role="group" aria-label="Template palette">
            <span>{tone || "All colors"}</span>
            {Object.entries(palettes).map(([id,hex])=>
              <button key={id} aria-label={"Filter by "+id} title={id} aria-pressed={tone===id}
                onClick={()=>{setTone(tone===id?"":id);pageTo(0)}}><i style={{background:hex}}/></button>)}
            {tone&&<button aria-label="Clear palette" onClick={()=>{setTone("");pageTo(0)}}>×</button>}
          </div>
          <div className="roomLine">
            <Link href={"/inspiration" + (demo ? "" : "?u=" + profile.login)}>
              <Sparkles size={15} /> Inspiration
            </Link>
            <button onClick={() => animate(!playing)}>
              {playing ? <Pause size={15} /> : <Play size={15} />}{" "}
              {playing ? "Pause" : "Play"} motion
            </button>
          </div>
          <div className="designWall">
            {skins.slice(page*6,(end+1)*6).map((s) => (
              <button
                key={s.slug}
                aria-pressed={s.slug === slug}
                onClick={() => choose(s.slug)}
              >
                <DesignThumbnail
                  src={
                    "/api/skin/" +
                    s.slug +
                    "/" +
                    profile.login +
                    ".svg?palette=" +
                    s.previewTheme +
                    "&accent=" +
                    recipe(s.slug).accent +
                    "&still=1"
                  }
                />
                <b>
                  {s.name}
                  {slug === s.slug && <Check size={15} />}
                </b>
                <small>
                  {recipe(s.slug).sections.length} sections ·{" "}
                  {s.animated ? "Animated" : "Static"}
                </small>
              </button>
            ))}
          </div>
          {end<pages-1&&<button className="loadDesigns" onClick={()=>more(extra+1)}>Load more designs ↓</button>}
          {skins.length>6&&<nav className="pageTurns" aria-label="Design pages">
            <button disabled={!page} onClick={()=>turnPage(page-1)}>← Previous</button>
            <select aria-label="README page" value={end} onChange={e=>turnPage(Number(e.target.value))}>{Array.from({length:pages},(_,n)=><option key={n} value={n}>Page {n+1} / {pages}</option>)}</select>
            <button disabled={end>=pages-1} onClick={()=>turnPage(end+1)}>Next →</button>
          </nav>}
          {!skins.length && (
            <button
              className="emptyRoom"
              onClick={() => {
                find("");
                narrow("All");setTone("");pageTo(0);
              }}
            >
              No designs found · Reset filters
            </button>
          )}
        </aside>
        <section id="preview" className="designStage">
          <div className="roomLine">
            <div>
              <h2>{skin.name}</h2>
              <p>{skin.description}</p>
            </div>
            <button
              className="roomSave"
              aria-label="Save template"
              aria-pressed={saved.includes(slug)}
              onClick={bookmark}
            >
              <Bookmark
                size={18}
                fill={saved.includes(slug) ? "currentColor" : "none"}
              />
            </button>
          </div>
          <details className="designContents">
            <summary>{sections.length} sections included</summary>
            <ol>{sections.map(id=><li key={id}>{labels[id as keyof typeof labels]||id}</li>)}</ol>
          </details>
          <div className="roomActions">
            {demo ? (
              <button
                className="btn-green"
                onClick={() =>
                  ask("login", () =>
                    report(
                      "Your design is ready. Review your profile, then download for GitHub.",
                    ),
                  )
                }
              >
                <Download size={16} /> Download for GitHub
              </button>
            ) : (
              <PublishReadme username={profile.login} markdown={md} />
            )}
            <a
              className="btn-secondary"
              href={studio}
              target="_blank"
              rel="noopener"
            >
              Use template <ArrowRight size={16} />
            </a>
            <button
              aria-expanded={settings}
              onClick={() => configure((v) => !v)}
            >
              <SlidersHorizontal size={16} />
              Customize <ChevronDown size={14} />
            </button>
            <a href="#catalog" className="backWall">
              <LayoutGrid size={15} />
              Designs
            </a>
          </div>
          {settings && (
            <div className="optionsTray">
              <div className="toneRow">
                {skin.tags.includes("Community") ? (
                  <small>Original artwork · Colors apply to components</small>
                ) : null}
                <div>
                  {Object.entries(palettes).map(([id, hex]) => (
                    <button
                      key={id}
                      title={PALETTE_LABELS[id as PaletteId]}
                      aria-label={PALETTE_LABELS[id as PaletteId]}
                      aria-pressed={palette === id}
                      style={{ background: hex }}
                      onClick={() => tint(id as PaletteId)}
                    />
                  ))}
                </div>
                <div>
                  {ACCENT_TOKENS.map((a) => (
                    <button
                      key={a.id}
                      aria-label={"Accent " + a.label}
                      title={a.label}
                      aria-pressed={accent === a.id}
                      style={{ background: a.hex }}
                      onClick={() => color(a.id)}
                    />
                  ))}
                </div>
              </div>
              <div className="roomFilters">
                {Object.entries(labels).filter(([id])=>["hero","about","insight","repos","rover","moth","skyline","delta","dispatch","compare","calendar","current"].includes(id)||recipe(slug).sections.includes(id)).map(([id, title]) => (
                  <button
                    key={id}
                    aria-pressed={sections.includes(id)}
                    disabled={sections.length === 1 && sections.includes(id)}
                    onClick={() => toggle(id)}
                  >
                    {sections.includes(id) && <Check size={13} />}
                    {title}
                  </button>
                ))}
              </div>
              {sections.includes("repos") && (
                <ProjectOptions
                  profile={profile}
                  layout={layout}
                  choose={(v) => {
                    arrange(v);
                    view("Preview");
                    setTimeout(() => {
                      const h = Array.from(
                        preview.current?.querySelectorAll("h3") || [],
                      ).find((e) =>
                        e.textContent?.includes("Featured repositories"),
                      );
                      h?.scrollIntoView({block:"center"});
                    }, 100);
                  }}
                  selected={selected}
                  select={select}
                />
              )}
              {sections.includes("diagram") && (
                <small>
                  Workflow adds a Mermaid diagram showing how you ship code.
                </small>
              )}
              <button
                className="resetRoom"
                onClick={() => {
                  include(recipe(slug).sections);
                  arrange(recipe(slug).layout);
                  select([]);
                  color(recipe(slug).accent);
                  tint(skin.previewTheme);
                }}
              >
                Reset design
              </button>
            </div>
          )}
          <div className="repoWindow">
            <div className="repoBar">
              <span>
                <img alt="" src={profile.avatarUrl} />
                {profile.login} / README.md
              </span>
              <div>
                {["Preview", "Code", "Split"].map((t) => (
                  <button
                    key={t}
                    aria-pressed={tab === t}
                    onClick={() =>
                      t === "Preview" ? view(t) : guard(() => view(t))
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div
              className={"repoScroll " + (tab === "Split" ? "sideCode" : "")}
              ref={preview}
              key={slug}
            >
              {tab !== "Code" && (
                <ReadmePreview
                  markdown={
                    playing
                      ? md
                      : md.replace(/(src="[^"]+\.svg\?[^"]+)"/g, '$1&still=1"')
                  }
                />
              )}
              {tab !== "Preview" && <pre>{code}</pre>}
            </div>
          </div>

          <div className="roomBottom">
            <button
              onClick={() =>
                guard(async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    report(
                      "Copied with live SVG links. Paste into README.md.",
                    );
                  } catch {
                    window.prompt("Copy README", code);
                  }
                })
              }
            >
              <Copy size={15} /> Copy Markdown
            </button>
            <button onClick={() => guard(download)}>
              <Download size={15} /> Markdown only
            </button>
            {session?.account&&sections.includes("hero")&&skin.animated&&<GifButton key={slug+palette+accent} path={"/api/skin/"+slug+"/"+profile.login+".svg?palette="+palette+"&accent="+accent}/>}
            {sections.includes("hero") && (
              <button
                onClick={() =>
                  guard(() => {
                    const a = document.createElement("a");
                    a.href =
                      "/api/skin/" +
                      slug +
                      "/" +
                      profile.login +
                      ".svg?palette=" +
                      palette +
                      "&accent=" +
                      accent;
                    a.download = "card-1.svg";
                    a.click();
                  })
                }
              >
                <Download size={15} /> Banner SVG
              </button>
            )}
            <Link href="/learn/readme-tutorial">README guide ↗</Link>
          </div>
          <p className="roomHelp">
            {session?.account
              ? "Paste Markdown once for live graphics. The optional ZIP also refreshes project text with GitHub Actions."
              : "Preview freely. Sign in to use a design or export the complete README."}
          </p>
        </section>
      </div>
    </div>
  );
}
