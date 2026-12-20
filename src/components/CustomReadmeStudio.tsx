"use client";
import {exportCode} from "@/lib/portable"
import { PublishReadme } from "./PublishReadme";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  SlidersHorizontal,
} from "lucide-react";
import { buildSampleProfile } from "@/lib/sample-profile";
import { README_SKINS } from "@/lib/skin-catalog";
import {
  ACCENT_TOKENS,
  PALETTE_LABELS,
  type AccentId,
  type PaletteId,
  type ProfileData,
} from "@/lib/types";
import {DesignChat} from "./DesignChat"
import {ImportPanel} from "./ImportPanel"
import {cards} from "@/lib/chart-cards"
import {statsThemes} from "@/lib/stats-themes"
import {profileLayouts} from "@/lib/profile-layouts"
import {savedDesign,readDesigns,presets,type Design} from "@/lib/design"
import { escapeXml,sanitizeUsername } from "@/lib/utils";

type BlockId = "pin"|"ring"|"overview"|"rhythm"| "snake"|"pulse"|"spotlight"|"imported"| "note"
  | "hero"
  | "typing"
  | "about"
  | "social"
  | "skills"
  | "stats"
  | "streak"
  | "languages"
  | "heatmap"
  | "trophies"
  | "repos"
  | "whoami"
  | "diagram"
  | "faq";

type BlockConfig = {
  id: BlockId;
  label: string;
  desc: string;
  enabled: boolean;
};

const DEFAULT_BLOCKS: BlockConfig[] = [
  { id: "hero", label: "Hero Skin Card", desc: "Choose any profile illustration", enabled: true },
  {id:"snake",label:"Contribution snake",desc:"An animated sweep through 28 weeks of activity",enabled:false},
  {id:"pulse",label:"Activity pulse",desc:"A moving chart for the last 60 days",enabled:false},
  ...(["pin","ring","overview","rhythm"] as const).map(id=>({id,label:cards[id][0],desc:cards[id][1],enabled:false})),
  {id:"spotlight",label:"Project cards",desc:"Three repositories side by side",enabled:false},
  {id:"imported",label:"Imported Markdown",desc:"Edit a file or public README in Import",enabled:false},
  {id:"note",label:"Personal note",desc:"Write your own section in Text & links",enabled:false},
  { id: "typing", label: "Animated Typing Header", desc: "Looping monospace intro line", enabled: false },
  { id: "about", label: "About & Current Focus", desc: "Short bio, role, location, currently building", enabled: true },
  { id: "social", label: "Social Link Badges", desc: "Clean Shields.io contact pills", enabled: true },
  { id: "skills", label: "Tech Stack Icons", desc: "Vector grid via skillicons.dev", enabled: true },
  { id: "stats", label: "GitHub Stats & Rank", desc: "Stars, commits, PRs, repos & grade ring", enabled: true },
  { id: "streak", label: "Contribution Streak", desc: "Current streak, best streak & total", enabled: true },
  { id: "languages", label: "Most Used Languages", desc: "Real language share bar & breakdown", enabled: true },
  { id: "heatmap", label: "Contribution Heatmap", desc: "Last 40 weeks of commit density", enabled: false },
  { id: "trophies", label: "Milestone Trophies", desc: "Rank badges for stars, repos & streak", enabled: false },
  { id: "repos", label: "Featured Repositories", desc: "Live table sorted by stars", enabled: true },
  { id: "whoami", label: "whoami Code Block", desc: "TypeScript developer profile snippet", enabled: false },
  { id: "diagram", label: "Mermaid Workflow", desc: "Native GitHub flowchart diagram", enabled: false },
  { id: "faq", label: "Collapsible About (<details>)", desc: "Native HTML accordion allowed on GitHub", enabled: false },
];

const SKILL_CHOICES = [
  { id: "ts", label: "TypeScript" },
  { id: "js", label: "JavaScript" },
  { id: "py", label: "Python" },
  { id: "react", label: "React" },
  { id: "nextjs", label: "Next.js" },
  { id: "nodejs", label: "Node.js" },
  { id: "tailwind", label: "Tailwind" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "rust", label: "Rust" },
  { id: "go", label: "Go" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
  { id: "postgres", label: "Postgres" },
  { id: "mongodb", label: "MongoDB" },
  { id: "redis", label: "Redis" },
  { id: "docker", label: "Docker" },
  { id: "aws", label: "AWS" },
  { id: "vercel", label: "Vercel" },
  { id: "git", label: "Git" },
  { id: "linux", label: "Linux" },
  { id: "figma", label: "Figma" },
  { id: "graphql", label: "GraphQL" },
  { id: "prisma", label: "Prisma" },
];

export function CustomReadmeStudio({ initialUsername = "",initialSkin,initialPane,savedName,initialOptions={} }: { initialOptions?:{layout?:string;widget?:string;theme?:string;repo?:string;phrase?:string}; initialUsername?: string;initialSkin?:string;initialPane?:string;savedName?:string }) {
  const {layout,widget,theme,repo,phrase}=initialOptions
  const [cardColor,recolor]=useState(theme&&Object.hasOwn(statsThemes,theme)?theme:"")
  const [pinName,pin]=useState(repo||"")
  const [usernameInput, setUsernameInput] = useState(initialUsername);
  const [profile, setProfile] = useState<ProfileData>(() =>
    buildSampleProfile(sanitizeUsername(initialUsername) || "priyanshubishtme"),
  );
  const [loading, setLoading] = useState(false);

  const [palette, setPalette] = useState<PaletteId>("dark");
  const [accent, setAccent] = useState<AccentId>("copper");
  const [autoDarkLight, setAutoDarkLight] = useState(false);
  const [heroSlug, setHeroSlug] = useState(README_SKINS.find(s=>s.slug===initialSkin)?.slug||"signature-profile");
  const [blocks, setBlocks] = useState<BlockConfig[]>(DEFAULT_BLOCKS);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    "ts",
    "js",
    "react",
    "nextjs",
    "nodejs",
    "tailwind",
    "py",
    "git",
  ]);

  // Editable custom text fields
  const [customRole, setCustomRole] = useState("Full-stack Engineer · Building in public");
  const [typingLine, setTypingLine] = useState("Building fast web apps & developer tools.");
  const [workingOn, setWorkingOn] = useState("My next open-source project");
  const [mantra, setMantra] = useState("Make useful things, then make them clear.");
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [email, setEmail] = useState("");

  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [editorPane, setEditorPane] = useState<"components" | "content" | "stack"|"ai"|"import">(initialPane==="ai"||initialPane==="import"?initialPane:"components");
  const [raw,setRaw]=useState("")
  const [imported,setImported]=useState("")
  const [note,setNote]=useState("")
  const [filter,setFilter]=useState("")
  const [saved,setSaved]=useState<Design[]>([])
  const [designName,setDesignName]=useState("My layout")
  const [notice,setNotice]=useState("")
  const [selected,setSelected]=useState<string[]>([])
  const repos=selected.length?selected.flatMap(name=>profile.repos.filter(r=>r.name===name)):profile.repos.slice(0,5)
  function applyLayout(layout:Design & {theme?:string;repo?:string}){
    recolor(layout.theme&&Object.hasOwn(statsThemes,layout.theme)?layout.theme:"")
    pin(layout.repo||"")
    setDesignName(layout.name)
    setHeroSlug(layout.hero);setAccent(layout.accent);setPalette(layout.palette)
    setCustomRole(layout.role);setTypingLine(layout.phrase);setTab("preview");setFilter("")
    setBlocks(prev=>{
      const active=layout.blocks.map(id=>({...DEFAULT_BLOCKS.find(b=>b.id===id)!,enabled:true}))
      return [...active,...prev.filter(b=>!active.some(a=>a.id===b.id)).map(b=>({...b,enabled:["note","imported"].includes(b.id)&&b.enabled}))]
    })
    setNotice("Applied "+layout.name)
  }
  useEffect(()=>{
    const list=readDesigns()
    setSaved(list)
    const current=list.find(d=>d.name===savedName)
    const starter=profileLayouts.find(x=>x.owner===layout)
    if(current)applyLayout(current)
    else if(starter)applyLayout(starter.layout)
    else if(widget&&Object.hasOwn(cards,widget)){
      setBlocks(DEFAULT_BLOCKS.map(b=>({...b,enabled:b.id===widget})).sort((a,b)=>Number(b.enabled)-Number(a.enabled)))
      if(widget==="typing"&&phrase)setTypingLine(phrase.slice(0,60))
    }
  },[savedName,layout,widget,phrase])
  function saveDesign(){
    const parsed=savedDesign.safeParse({theme:cardColor,repo:pinName,name:designName,hero:heroSlug,accent,palette,role:customRole,phrase:typingLine,
      blocks:blocks.filter(b=>b.enabled&&b.id!=="imported"&&b.id!=="note").map(b=>b.id)})
    if(!parsed.success){setNotice("Choose a block and use short plain text for the name, role and typing phrase.");return}
    const list=[parsed.data,...readDesigns().filter(d=>d.name!==parsed.data.name)].slice(0,12)
    try{localStorage.setItem("gitfaces_designs",JSON.stringify(list));setSaved(list);setNotice("Layout saved on this device.")}catch{setNotice("Browser storage is unavailable.")}
  }
  function enable(id:BlockId){setBlocks(prev=>prev.map(b=>b.id===id?{...b,enabled:true}:b))}

  const [copied, setCopied] = useState(false);
  const [failure,setFailure]=useState("")
  async function loadUser(raw: string) {
    const clean = sanitizeUsername(raw);
    if (!clean) return;
    setFailure("");setLoading(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      if(!res.ok) throw Error()
      if (res.ok) {
        const data = (await res.json()) as ProfileData;
        setProfile(data);setSelected([]);
        if (data.blog && !website) setWebsite(data.blog);
      }
    } catch {setFailure("Could not load this GitHub account. Check the username and try again.")} finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialUsername) loadUser(initialUsername);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUsername]);

  function toggleBlock(id: BlockId) {
    if(id==="imported"&&!imported){setEditorPane("import");return}
    if(id==="note"&&!note){setEditorPane("content");return}
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b)));
  }

  function moveBlock(index: number, delta: -1 | 1) {
    setBlocks((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function toggleSkill(id: string) {
    setSelectedSkills((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const [baseUrl,setBaseUrl]=useState("")
  useEffect(()=>setBaseUrl(window.location.origin),[])
  const sampleQ = profile.source === "sample" ? "&mode=sample" : "";

  const widgetQ=(path:string)=>sampleQ+(cardColor&&!autoDarkLight?"&theme="+encodeURIComponent(cardColor):"")+(path.includes("/pin/")&&profile.repos.some(r=>r.name===pinName)?"&repo="+encodeURIComponent(pinName):"")
  const makeImgTag = (path: string, alt: string) => {
    const extra=path.startsWith("/api/widget/")?widgetQ(path):sampleQ
    if (!autoDarkLight) {
      return `<img src="${baseUrl}${path}?palette=${palette}&accent=${accent}${extra}" alt="${alt}" />`;
    }
    return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${baseUrl}${path}?palette=dark&accent=${accent}${extra}" />\n  <source media="(prefers-color-scheme: light)" srcset="${baseUrl}${path}?palette=warm&accent=${accent}${extra}" />\n  <img alt="${alt}" src="${baseUrl}${path}?palette=${palette}&accent=${accent}${extra}" />\n</picture>`;
  };

  const markdown = useMemo(() => {
    const parts: string[] = [];

    for (const block of blocks) {
      if (!block.enabled) continue;
      switch (block.id) {
        case "pin":case "overview":case "ring":case "rhythm":case "snake":case "pulse":case "spotlight":
          parts.push(`<p align="center">\n  ${makeImgTag(`/api/widget/${block.id}/${encodeURIComponent(profile.login)}.svg`,block.label)}\n</p>`)
          break
        case "imported":parts.push(imported);break
        case "note":parts.push(note);break
        case "hero":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/skin/${heroSlug}/${encodeURIComponent(profile.login)}.svg`, `${escapeXml(profile.name)} banner`)}\n</p>`,
          );
          break;
        case "typing":
          parts.push(
            `<p align="center">\n  <img src="${baseUrl}/api/widget/typing/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}&text=${encodeURIComponent(typingLine)}${widgetQ("typing")}" alt="${escapeXml(typingLine)}" />\n</p>`,
          );
          break;
        case "about":
          parts.push(
            `### About\n\n**${profile.name}** — ${customRole}\n\n${profile.bio || "Building useful software and shipping in public."}\n\n- Currently working on: **${workingOn}**\n- Location: **${profile.location || "Earth"}**\n- Stats snapshot: **${profile.publicRepos}** repos · **${profile.totalStars}** stars · **${profile.contributions.total}** contributions`,
          );
          break;
        case "social": {
          const pills: string[] = [];
          pills.push(
            `[![GitHub](https://img.shields.io/badge/GitHub-${encodeURIComponent(profile.login)}-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/${profile.login})`,
          );
          if (website)
            pills.push(
              `[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-C4572B?style=for-the-badge&logo=vercel&logoColor=white)](${website})`,
            );
          if (twitter)
            pills.push(
              `[![X](https://img.shields.io/badge/X-@${encodeURIComponent(twitter.replace(/^@/, ""))}-0A0A0A?style=for-the-badge&logo=x&logoColor=white)](https://x.com/${twitter.replace(/^@/, "")})`,
            );
          if (linkedin)
            pills.push(
              `[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/${linkedin})`,
            );
          if (email)
            pills.push(
              `[![Email](https://img.shields.io/badge/Email-Say%20Hi-2F8F4E?style=for-the-badge&logo=gmail&logoColor=white)](mailto:${email})`,
            );
          parts.push(pills.join(" "));
          break;
        }
        case "skills":
          if (selectedSkills.length > 0) {
            parts.push(
              `### Tech stack\n\n<p align="left">\n  <img src="https://skillicons.dev/icons?i=${selectedSkills.join(",")}&theme=${palette === "light" || palette === "warm" ? "light" : "dark"}" alt="Tech stack icons" />\n</p>`,
            );
          }
          break;
        case "stats":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/stats/${encodeURIComponent(profile.login)}.svg`, "GitHub stats")}\n</p>`,
          );
          break;
        case "streak":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/streak/${encodeURIComponent(profile.login)}.svg`, "Contribution streak")}\n</p>`,
          );
          break;
        case "languages":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/languages/${encodeURIComponent(profile.login)}.svg`, "Most used languages")}\n</p>`,
          );
          break;
        case "heatmap":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/heatmap/${encodeURIComponent(profile.login)}.svg`, "Contribution heatmap")}\n</p>`,
          );
          break;
        case "trophies":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/trophies/${encodeURIComponent(profile.login)}.svg`, "GitHub trophies")}\n</p>`,
          );
          break;
        case "repos":
          parts.push(
            `### Featured repositories\n\n| Repository | Description | Language | Stars |\n| :--- | :--- | :--- | ---: |\n${repos
              .map(
                (r) =>
                  `| [${r.name}](${r.url}) | ${r.description || "A project in progress."} | ${r.language || "—"} | ${r.stars} |`,
              )
              .join("\n")}`,
          );
          break;
        case "whoami":
          parts.push(
            `### whoami\n\n\`\`\`ts\nconst ${profile.login.replace(/[^a-zA-Z0-9_]/g, "_")}: Developer = {\n  name:      "${profile.name}",\n  role:      "${customRole}",\n  location:  "${profile.location || "Earth"}",\n  currently: "${workingOn}",\n  stack:     [${profile.languages.slice(0, 5).map((l) => `"${l.name}"`).join(", ")}],\n  mantra:    "${mantra}"\n};\n\`\`\``,
          );
          break;
        case "diagram":
          parts.push(
            `### Workflow\n\n\`\`\`mermaid\nflowchart LR\n  A["@${profile.login}"] --> B["Build & Push"]\n  B --> C["${profile.publicRepos} Repositories"]\n  C --> D["${profile.totalStars} Stars"]\n\`\`\``,
          );
          break;
        case "faq":
          parts.push(
            `<details>\n  <summary><strong>More about ${profile.name}</strong></summary>\n\n  - Currently building: ${workingOn}\n  - Best contribution streak: ${profile.contributions.bestStreak} days\n  - Mantra: _${mantra}_\n\n</details>`,
          );
          break;
      }
    }

    parts.push(`---\n_Built with [GitFaces](${baseUrl})_`);
    return parts.join("\n\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, profile, heroSlug, palette, accent, autoDarkLight, selectedSkills, customRole, typingLine, workingOn, mantra, website, twitter, linkedin, email, baseUrl,note,imported,selected,cardColor,pinName]);

  const code=exportCode(markdown,baseUrl)
  async function copyMd() {
    try {await navigator.clipboard.writeText(code)} catch {window.prompt("Copy your Markdown",code); return}
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function downloadMd() {
    const blob = new Blob([code], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  const enabledCount = blocks.filter((b) => b.enabled).length;

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 pb-20">
      {failure&&<p role="alert">{failure}</p>}
      {profile.source==="sample"&&<p className="badge mb-4">Sample preview</p>}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[var(--hairline)]">
        <div className="grid gap-2">
          <div className="flex items-center gap-2.5">
            <span className="micro-label text-[var(--accent)]">Custom Component Studio</span>
            <span className="badge">{enabledCount} active blocks</span>
          </div>
          <h1 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.06]">
            Customize your README
          </h1>
          <p className="text-[15px] text-[var(--ink-soft)] max-w-[58ch]">
            Reorder blocks, edit your introduction and choose the statistics to show.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUser(usernameInput);
          }}
          className="flex items-stretch border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85 w-full lg:w-[340px]"
        >
          <span className="inline-flex items-center pl-3 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">@</span>
          <input
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="github-username"
            className="flex-1 min-w-0 py-2 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
          />
          <button type="submit" className="bg-[var(--ink)] text-white px-4 text-[13px] font-medium cursor-pointer">
            {loading ? "Loading…" : "Load"}
          </button>
        </form>
      </div>

      {/* Main split */}
      <div className="quickLayouts"><strong>Start with a layout</strong>{presets.map(d=><button key={d.name} onClick={()=>applyLayout(d)}>{d.name}</button>)}
      <select aria-label="Community layouts" className="max-w-full text-sm" value="" onChange={e=>{const x=profileLayouts.find(p=>p.owner===e.target.value);if(x)applyLayout(x.layout)}}><option value="">More layouts…</option>{profileLayouts.map(p=><option key={p.owner} value={p.owner}>{p.layout.name}</option>)}</select>
      <button onClick={()=>setEditorPane("import")}>Import README</button>
      <button onClick={()=>setEditorPane("ai")}>✦ Design with AI</button></div>
      {notice&&<p className="layoutNotice" role="status">{notice}</p>}
      <div className="editor grid xl:grid-cols-[440px_minmax(0,1fr)] gap-6 pt-6 items-start">
        {/* LEFT: Component & Content controls */}
        <div className="jump xl:hidden"><a href="#choices">Edit blocks</a><a href="#preview">Preview &amp; export ↓</a></div>
        <section id="choices" className="hairline-card p-5 grid gap-5">
          {/* Sub-tabs */}
          <div className="paneTabs">
            {[
              { id: "components" as const, label: "Blocks" },
              { id: "content" as const, label: "Text & links" },
              { id: "stack" as const, label: "Skills" },
              {id:"import" as const,label:"Import"},
              {id:"ai" as const,label:"✦ AI"},
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={editorPane===t.id} onClick={() => setEditorPane(t.id)}
                className={`py-2 cursor-pointer ${
                  editorPane === t.id ? "bg-[var(--ink)] text-white" : "text-[var(--ink-soft)] hover:bg-black/5"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div hidden={editorPane!=="ai"}><DesignChat apply={applyLayout}/></div>
          {editorPane==="import"&&<ImportPanel user={profile.source==="sample"?"":profile.login} value={raw} change={setRaw} enable={()=>{setImported(raw);enable("imported");setNotice("Markdown added. Review it in Code before exporting.")}}/>}
          {editorPane==="components"&&<>
          <div className="grid gap-3 pb-4 border-b border-[var(--hairline)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="micro-label text-[var(--ink-mute)] inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3 h-3" /> Theme
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--ink-soft)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDarkLight}
                  onChange={(e) => setAutoDarkLight(e.target.checked)}
                />
                Auto dark/light &lt;picture&gt;
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {!autoDarkLight&&<label className="w-full text-sm">Stats card theme<select className="field" value={cardColor} onChange={e=>recolor(e.target.value)}><option value="">Match banner</option>{Object.keys(statsThemes).map(k=><option key={k}>{k}</option>)}</select></label>}
              {blocks.some(b=>b.id==="pin"&&b.enabled)&&<label className="w-full text-sm">Pinned project<select className="field" value={pinName} onChange={e=>pin(e.target.value)}><option value="">First repository</option>{profile.repos.map(r=><option key={r.name}>{r.name}</option>)}</select></label>}
              {(["dark", "light", "terminal", "jewel", "warm"] as PaletteId[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPalette(p)}
                  className={`px-2 py-1 text-[11px] font-mono rounded-[2px] border cursor-pointer ${
                    palette === p ? "border-[var(--ink)] bg-black/5 font-medium" : "border-[var(--hairline)] text-[var(--ink-mute)]"
                  }`}
                >
                  {PALETTE_LABELS[p]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase text-[var(--ink-mute)]">Accent</span>
              {ACCENT_TOKENS.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  title={tok.label}
                  onClick={() => setAccent(tok.id)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    accent === tok.id ? "scale-125 border-[var(--ink)]" : "border-black/15"
                  }`}
                  style={{ backgroundColor: tok.hex }}
                />
              ))}
            </div>
          </div>

          </>}
          {editorPane === "components" && (
            <div className="grid gap-2">
              <div className="grid gap-1.5 mb-2">
                <label className="micro-label text-[var(--ink-mute)]" htmlFor="hero-skin-select">
                  Hero banner skin
                </label>
                <select
                  id="hero-skin-select"
                  value={heroSlug}
                  onChange={(e) => setHeroSlug(e.target.value)}
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-2 text-[13px]"
                >
                  {README_SKINS.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <input className="field" aria-label="Search blocks" placeholder="Search blocks, e.g. snake" value={filter} onChange={e=>setFilter(e.target.value)}/>
              {blocks.map((block, idx) => (block.label+" "+block.desc).toLowerCase().includes(filter.toLowerCase())&&(
                <div
                  key={block.id} draggable onDragStart={e=>e.dataTransfer.setData("application/x-gitfaces-block",String(idx))}
                  onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=e.dataTransfer.getData("application/x-gitfaces-block");if(from&&Number.isInteger(+from)&&+from>=0&&+from<blocks.length){const next=[...blocks];next.splice(idx,0,...next.splice(+from,1));setBlocks(next)}}}
                  className={`p-2.5 rounded-[3px] border flex items-center justify-between gap-2 ${
                    block.enabled ? "border-[var(--ink)] bg-white/70" : "border-[var(--hairline)] opacity-75"
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={block.enabled}
                      onChange={() => toggleBlock(block.id)}
                      className="mt-1"
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate">{block.label}</p>
                      <p className="text-[11px] text-[var(--ink-mute)] truncate">{block.desc}</p>
                    </div>
                  </label>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-[var(--ink-mute)] hover:text-[var(--ink)] disabled:opacity-25 cursor-pointer"
                      aria-label={`Move ${block.label} up`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      className="p-1 text-[var(--ink-mute)] hover:text-[var(--ink)] disabled:opacity-25 cursor-pointer"
                      aria-label={`Move ${block.label} down`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {editorPane === "content" && (
            <div className="grid gap-3">
              <label className="designer">Personal note<textarea rows={4} value={note} onChange={e=>{setNote(e.target.value);enable("note")}} placeholder="Write a section in Markdown"/></label>
              <details className="repoPick"><summary>Featured projects · {selected.length||"Auto"}</summary>
               <p>Choose up to five repositories in display order. Leave blank for the top five.</p>
               {profile.repos.map(repo=><label key={repo.name}><input type="checkbox" disabled={!selected.includes(repo.name)&&selected.length===5} checked={selected.includes(repo.name)} onChange={e=>{enable("repos");setSelected(e.target.checked?[...selected,repo.name]:selected.filter(n=>n!==repo.name))}}/>{repo.name}</label>)}
              </details>
              {[
                { label: "Role / headline", val: customRole, set: setCustomRole },
                { label: "Animated typing phrase", val: typingLine, set: setTypingLine },
                { label: "Currently working on", val: workingOn, set: setWorkingOn },
                { label: "Mantra / quote", val: mantra, set: setMantra },
                { label: "Portfolio / Website URL", val: website, set: setWebsite, ph: "https://..." },
                { label: "X / Twitter handle", val: twitter, set: setTwitter, ph: "handle" },
                { label: "LinkedIn username", val: linkedin, set: setLinkedin, ph: "in/handle" },
                { label: "Email address", val: email, set: setEmail, ph: "you@example.com" },
              ].map((f) => (
                <label key={f.label} className="grid gap-1">
                  <span className="micro-label text-[var(--ink-mute)]">{f.label}</span>
                  <input
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    placeholder={f.ph || ""}
                    className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-2 text-[13px] focus:border-[var(--ink)] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          )}

          {editorPane === "stack" && (
            <div className="grid gap-3">
              <p className="text-[12px] text-[var(--ink-soft)]">
                Select the technologies you actually use today ({selectedSkills.length} selected):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_CHOICES.map((sk) => {
                  const active = selectedSkills.includes(sk.id);
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => toggleSkill(sk.id)}
                      className={`px-2.5 py-1 rounded-[2px] text-[12px] font-mono border cursor-pointer ${
                        active
                          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                          : "border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--ink)]"
                      }`}
                    >
                      {sk.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <details className="designer savedLayouts"><summary>Save or reuse a layout</summary>
          <p>Remember the block order, theme, role and typing phrase on this device. Imported text, links and keys are excluded.</p>
          <input aria-label="Layout name" value={designName} onChange={e=>setDesignName(e.target.value)} maxLength={50}/>
          <button className="btn-secondary" onClick={saveDesign}>Save layout</button>
          {saved.map(d=><button key={d.name} className="btn-secondary" onClick={()=>applyLayout(d)}>{d.name}</button>)}
          </details>
        </section>

        <section id="preview" className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <PublishReadme username={profile.login} markdown={markdown} sample={profile.source==="sample"}/>
              <button type="button" onClick={copyMd} className="btn-secondary text-[13px]">
                {copied ? <Check className="w-3.5 h-3.5 text-[var(--git-add)]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Markdown"}
              </button>
              <button type="button" onClick={downloadMd} className="btn-secondary text-[13px]">
                <Download className="w-3.5 h-3.5" /> Download README.md
              </button>
            </div>

            <Link href={profile.source==="sample"?"/templates":"/templates?u="+profile.login} className="font-mono text-[11px] text-[var(--ink-mute)] hover:text-[var(--ink)]">
              ← Back to template gallery
            </Link>
          </div>

          {code!==markdown&&<small className="exportHint">Upload the gitfaces folder from the ZIP with your Markdown. External badges may need a connection.</small>}
          <div className="rounded-[4px] border border-[#2B313A] bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#161B22] border-b border-[#2B313A]">
              <span className="font-mono text-[12px] text-[#8B949E]">
                {profile.login} / README.md
              </span>
              <div className="flex border border-[#30363D] rounded-[3px] overflow-hidden text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setTab("preview")}
                  className={`px-2.5 py-1 cursor-pointer ${
                    tab === "preview" ? "bg-[#30363D] text-white" : "text-[#8B949E]"
                  }`}
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setTab("code")}
                  className={`px-2.5 py-1 cursor-pointer ${
                    tab === "code" ? "bg-[#30363D] text-white" : "text-[#8B949E]"
                  }`}
                >
                  Code
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[760px] overflow-y-auto thin-scroll">
              {tab === "preview" ? (
                <div className="grid gap-6">
                  {blocks
                    .filter((b) => b.enabled)
                    .map((b) => {
                      switch (b.id) {
                        case "hero":
                          return (
                            <img
                              key="hero"
                              src={`/api/skin/${heroSlug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}${sampleQ}`}
                              alt="Hero skin"
                              className="w-full rounded-[6px]"
                            />
                          );
                        case "typing":
                          return (
                            <img
                              key="typing"
                              src={`/api/widget/typing/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}&text=${encodeURIComponent(typingLine)}${widgetQ("typing")}`}
                              alt={typingLine}
                              className="w-full rounded-[6px]"
                            />
                          );
                        case "about":
                          return (
                            <div key="about" className="grid gap-2 text-[14px]">
                              <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">About</h3>
                              <p><strong>{profile.name}</strong> — {customRole}</p>
                              <p className="text-[#C9D1D9]">{profile.bio || "Building useful software and shipping in public."}</p>
                              <ul className="list-disc pl-5 text-[#C9D1D9] text-[13px] grid gap-1">
                                <li>Currently working on: <strong>{workingOn}</strong></li>
                                <li>Location: <strong>{profile.location || "Earth"}</strong></li>
                                <li>Stats: <strong>{profile.publicRepos}</strong> repos · <strong>{profile.totalStars}</strong> stars · <strong>{profile.contributions.total}</strong> contributions</li>
                              </ul>
                            </div>
                          );
                        case "social":
                          return (
                            <div key="social" className="flex flex-wrap gap-2 justify-center">
                              <span className="px-3 py-1.5 rounded-[3px] bg-[#1F242C] font-mono text-[11px]">GITHUB: {profile.login}</span>
                              {website && <span className="px-3 py-1.5 rounded-[3px] bg-[#C4572B] font-mono text-[11px]">PORTFOLIO</span>}
                              {twitter && <span className="px-3 py-1.5 rounded-[3px] bg-[#0A0A0A] border border-[#30363D] font-mono text-[11px]">X: @{twitter.replace(/^@/, "")}</span>}
                              {linkedin && <span className="px-3 py-1.5 rounded-[3px] bg-[#0A66C2] font-mono text-[11px]">LINKEDIN</span>}
                              {email && <span className="px-3 py-1.5 rounded-[3px] bg-[#2F8F4E] font-mono text-[11px]">EMAIL</span>}
                            </div>
                          );
                        case "skills":
                          return selectedSkills.length > 0 ? (
                            <div key="skills" className="grid gap-2">
                              <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">Tech stack</h3>
                              <img
                                src={`https://skillicons.dev/icons?i=${selectedSkills.join(",")}&theme=${palette === "light" || palette === "warm" ? "light" : "dark"}`}
                                alt="Tech stack icons"
                                className="max-w-full"
                              />
                            </div>
                          ) : null;
                        case "imported":case "note":return <pre key={b.id} className="whitespace-pre-wrap break-words text-xs">{b.id==="imported"?imported:note}</pre>
                        case "pin":case "overview":case "ring":case "rhythm":case "snake":case "pulse":case "spotlight":
                        case "stats":
                        case "streak":
                        case "languages":
                        case "heatmap":
                        case "trophies":
                          return (
                            <img
                              key={b.id}
                              src={`/api/widget/${b.id}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}${widgetQ("/"+b.id+"/")}`}
                              alt={b.label}
                              className="max-w-full mx-auto rounded-[6px]"
                            />
                          );
                        case "repos":
                          return (
                            <div key="repos" className="grid gap-2">
                              <h3 className="text-[16px] font-semibold pb-1.5 border-b border-[#21262D]">Featured repositories</h3>
                              <table className="w-full text-left border-collapse text-[12px]">
                                <thead>
                                  <tr className="border-b border-[#30363D] text-[#8B949E]">
                                    <th className="py-1.5 pr-3">Repository</th>
                                    <th className="py-1.5 pr-3">Language</th>
                                    <th className="py-1.5 text-right">Stars</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {repos.map((r) => (
                                    <tr key={r.name} className="border-b border-[#21262D]">
                                      <td className="py-2 pr-3 text-[#58A6FF] font-medium">{r.name}</td>
                                      <td className="py-2 pr-3 text-[#C9D1D9]">{r.language || "—"}</td>
                                      <td className="py-2 text-right font-mono">{r.stars}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        case "whoami":
                          return (
                            <pre key="whoami" className="rounded-[4px] bg-[#161B22] border border-[#30363D] p-4 font-mono text-[12px] overflow-x-auto text-[#C9D1D9]">{`const ${profile.login.replace(/[^a-zA-Z0-9_]/g, "_")}: Developer = {
  name:      "${profile.name}",
  role:      "${customRole}",
  location:  "${profile.location || "Earth"}",
  currently: "${workingOn}",
  mantra:    "${mantra}"
};`}</pre>
                          );
                        case "diagram":
                          return (
                            <div key="diagram" className="rounded-[4px] bg-[#161B22] border border-[#30363D] p-3 font-mono text-[11px] text-[#8B949E]">
                              [Mermaid Flowchart] @{profile.login} → Build & Push → {profile.publicRepos} Repositories → {profile.totalStars} Stars
                            </div>
                          );
                        case "faq":
                          return (
                            <details key="faq" className="rounded-[4px] bg-[#161B22] border border-[#30363D] p-3 text-[13px]">
                              <summary className="cursor-pointer font-semibold">More about {profile.name}</summary>
                              <ul className="list-disc pl-5 mt-2 text-[#C9D1D9] grid gap-1 text-[12px]">
                                <li>Currently building: {workingOn}</li>
                                <li>Best streak: {profile.contributions.bestStreak} days</li>
                                <li>Mantra: <em>{mantra}</em></li>
                              </ul>
                            </details>
                          );
                      }
                    })}
                </div>
              ) : (
                <pre className="font-mono text-[12px] leading-[1.6] text-[#C9D1D9] whitespace-pre-wrap break-words">
                  {code}
                </pre>
              )}
            </div>
          </div>
        </section>
      </div>

    </div>
  );
}
