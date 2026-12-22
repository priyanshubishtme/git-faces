"use client";
import {StudioMode,LayoutPicker,ColorPicker,SectionArt} from "./VisualPicker"
import {DraftButton} from "./Account"
import {studio} from "@/lib/draft"
import {recipe} from "@/lib/collections"
import {focusSection,layoutOf,projectSection,workflowDiagram} from "@/lib/projects"
import {ProjectOptions} from "./ProjectOptions"
import {ReadmePreview} from "./ReadmePreview"
import {exportCode} from "@/lib/portable"
import { PublishReadme } from "./PublishReadme";

import {ThemeSwitch} from "./ThemeSwitch"
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Layers,Type,Boxes,Import,Sparkles,Images,Monitor,Smartphone,PanelRight,ChevronLeft,ChevronRight,GripVertical,Maximize2,Minimize2,
  PanelsTopLeft,FolderGit2,Plus,
  Check,
  Copy,
  Download,
  SlidersHorizontal,
} from "lucide-react";
import {LiveProfile,syncProfile} from "@/components/LiveProfile";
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
import {savedDesign,readDesigns,type Design} from "@/lib/design"
import { escapeXml,sanitizeUsername } from "@/lib/utils";

type BlockId = "insight"|"focus"| "pin"|"ring"|"overview"|"rhythm"| "snake"|"pulse"|"spotlight"|"imported"| "note"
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
  { id: "hero", label: "Profile banner", desc: "Choose any profile illustration", enabled: true },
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
  { id: "stats", label: "GitHub stats", desc: "Stars, contributions and active days", enabled: true },
  { id: "streak", label: "Contribution Streak", desc: "Current streak, best streak & total", enabled: true },
  { id: "languages", label: "Most Used Languages", desc: "Real language share bar & breakdown", enabled: true },
  { id: "heatmap", label: "Contribution Heatmap", desc: "Last 40 weeks of commit density", enabled: false },
  { id: "trophies", label: "Milestone Trophies", desc: "Rank badges for stars, repos & streak", enabled: false },
  {id:"insight",label:"Activity panel",desc:"Match your stats graphic to your banner",enabled:false},
  {id:"focus",label:"Currently building",desc:"Highlight the leading repository",enabled:false},
  { id: "repos", label: "Featured Repositories", desc: "Table, list or cards · choose projects", enabled: true },
  { id: "whoami", label: "whoami Code Block", desc: "TypeScript developer profile snippet", enabled: false },
  { id: "diagram", label: "Mermaid Workflow", desc: "Native GitHub flowchart diagram", enabled: false },
  { id: "faq", label: "Expandable FAQ", desc: "Add a short question and answer", enabled: false },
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

type Props={ initialOptions?:{format?:string;projects?:string;sections?:string;palette?:string;accent?:string;layout?:string;widget?:string;theme?:string;repo?:string;phrase?:string}; initialUsername?: string;initialSkin?:string;initialPane?:string;savedName?:string }
export function CustomReadmeStudio(props:Props){
return <LiveProfile username={props.initialUsername}>{data=><Workbench key={data.login} {...props} data={data}/>}</LiveProfile>
}
function Workbench({data, initialUsername = "",initialSkin,initialPane,savedName,initialOptions={} }: Props & {data:ProfileData}) {
  const {layout,widget,theme,repo,phrase}=initialOptions
  const [cardColor,recolor]=useState(theme&&Object.hasOwn(statsThemes,theme)?theme:"")
  const [pinName,pin]=useState(repo||"")
  const [usernameInput, setUsernameInput] = useState(initialUsername||data.login);
  const [profile, setProfile] = useState<ProfileData>(data);
  const [loading, setLoading] = useState(false);

  const [palette, setPalette] = useState<PaletteId>(Object.keys(PALETTE_LABELS).find(k=>k===initialOptions.palette) as PaletteId||README_SKINS.find(s=>s.slug===initialSkin)?.previewTheme||"dark");
  const [accent, setAccent] = useState<AccentId>(ACCENT_TOKENS.find(t=>t.id===initialOptions.accent)?.id||recipe(initialSkin||"afterglow").accent);
  const [autoDarkLight, setAutoDarkLight] = useState(false);
  const [heroSlug, setHeroSlug] = useState(README_SKINS.find(s=>s.slug===initialSkin)?.slug||"afterglow");
  const [blocks, setBlocks] = useState<BlockConfig[]>(()=>{
    const ids=["hero","about","insight","repos","skills"]
    return DEFAULT_BLOCKS.map(b=>({...b,enabled:ids.includes(b.id)})).sort((a,b)=>(a.enabled?ids.indexOf(a.id):100)-(b.enabled?ids.indexOf(b.id):100))
  });
  const [selectedSkills, setSelectedSkills] = useState<string[]>(()=>data.languages.map(l=>({JavaScript:"js",TypeScript:"ts",Python:"py"}[l.name]||l.name.toLowerCase())).filter(id=>SKILL_CHOICES.some(x=>x.id===id)));

  // Editable custom text fields
  const [bio,setBio]=useState(data.bio||data.name)
  const [customRole, setCustomRole] = useState("");
  const [typingLine, setTypingLine] = useState("Building fast web apps and developer tools.");
  const [workingOn, setWorkingOn] = useState("");
  const [mantra, setMantra] = useState("Make useful things, then make them clear.");
  const [website, setWebsite] = useState(data.blog||"");
  const [twitter, setTwitter] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [email, setEmail] = useState("");

  const [showPreview,setShowPreview]=useState(Boolean(initialSkin||widget))
  const [expanded,expand]=useState(false)
  const [phone,device]=useState(false)
  const [zoom,scale]=useState(100)
  const [floating,popout]=useState(false)
  const [aiOpen,openAi]=useState(initialPane==="ai")
  const [mobileAi,setMobileAi]=useState(initialPane==="ai")
  const [isNarrow, setIsNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 949px)")
    const sync = () => setIsNarrow(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])
  function toggleChat(){
    const next=!aiOpen
    openAi(next);setMobileAi(next)
    if(next){expand(false);setShowPreview(false)}
  }
  useEffect(()=>{
   if(!aiOpen)return
   const close=(event:KeyboardEvent)=>{if(event.key==="Escape"&&!document.querySelector("dialog[open]")){openAi(false);setMobileAi(false)}}
   window.addEventListener("keydown",close)
   return ()=>window.removeEventListener("keydown",close)
  },[aiOpen])
  const rail=useRef<HTMLElement>(null)
  const [selectedBlock,focusBlock]=useState<BlockId>("hero")
  function pickPanel(panel:"layouts"|"components"|"content"|"stack"|"import"|"themes"|"projects"){
    setEditorPane(panel);setFilter("");activeOnly(false);setMobileAi(false);if(isNarrow)openAi(false);setShowPreview(false);expand(false)
    rail.current?.scrollTo(0,0)
  }
  function shift(id:BlockId,to:number){
    const visible=blocks.filter(b=>b.enabled)
    const index=visible.findIndex(b=>b.id===id)
    if(index<0||to<0||to>=visible.length)return
    visible.splice(to,0,...visible.splice(index,1))
    setBlocks([...visible,...blocks.filter(b=>!b.enabled)])
    focusBlock(id);setTab("preview")
  }

  const [tab, setTab] = useState<"preview" | "code" | "both">("preview");
  const [editorPane, setEditorPane] = useState<"layouts"|"components" | "content" | "stack"|"themes"|"import"|"projects">(initialPane==="import"?"import":initialSkin||widget?"components":"layouts");
  const [raw,setRaw]=useState("")
  const [imported,setImported]=useState("")
  const [note,setNote]=useState("")
  const [filter,setFilter]=useState("")
  const [bannerQuery,searchBanners]=useState("")
  const [onlyActive,activeOnly]=useState(false)
  const [saved,setSaved]=useState<Design[]>([])
  const [designName,setDesignName]=useState("My layout")
  const [notice,setNotice]=useState("")
  const [format,setFormat]=useState(layoutOf(initialOptions.format))
  const [selected,setSelected]=useState<string[]>(()=>initialOptions.projects?.split(",").filter(n=>data.repos.some(r=>r.name===n)).slice(0,6)||[])

  function applyLayout(layout:Design & {theme?:string;repo?:string;format?:string}){
    if(layout.format)setFormat(layoutOf(layout.format))
    recolor(layout.theme&&Object.hasOwn(statsThemes,layout.theme)?layout.theme:"")
    pin(layout.repo||"")
    setDesignName(layout.name)
    setHeroSlug(layout.hero);setAccent(layout.accent);setPalette(layout.palette)
    setCustomRole(layout.role);setTypingLine(layout.phrase);setTab("preview");setFilter("")
    setBlocks(prev=>{
      const active=layout.blocks.map(id=>({...DEFAULT_BLOCKS.find(b=>b.id===id)!,enabled:true}))
      return [...active,...prev.filter(b=>!active.some(a=>a.id===b.id)).map(b=>({...b,enabled:["note","imported"].includes(b.id)&&b.enabled}))]
    })
    setNotice("Applied "+layout.name);setMobileAi(false);if(isNarrow)openAi(false);setAutoDarkLight(false);setShowPreview(true);document.querySelector("#preview .thin-scroll")?.scrollTo(0,0)
  }
  useEffect(()=>{
    const list=readDesigns()
    setSaved(list)
    const current=list.find(d=>d.name===savedName)
    const starter=profileLayouts.find(x=>x.owner===layout)
    if(initialOptions.sections){
      const ids=initialOptions.sections.split(",")
      setBlocks(DEFAULT_BLOCKS.map(b=>({...b,enabled:ids.includes(b.id)})).sort((a,b)=>(a.enabled?ids.indexOf(a.id):100)-(b.enabled?ids.indexOf(b.id):100)))
    }else if(current)applyLayout(current)
    else if(starter)applyLayout(starter.layout)
    else if(widget&&Object.hasOwn(cards,widget)){
      setBlocks(DEFAULT_BLOCKS.map(b=>({...b,enabled:b.id===widget})).sort((a,b)=>Number(b.enabled)-Number(a.enabled)))
      if(widget==="typing"&&phrase)setTypingLine(phrase.slice(0,60))
    }
  },[savedName,layout,widget,phrase])
  function saveDesign(){
    const parsed=savedDesign.safeParse({format,theme:cardColor,repo:pinName,name:designName,hero:heroSlug,accent,palette,role:customRole,phrase:typingLine,
      blocks:blocks.filter(b=>b.enabled&&b.id!=="imported"&&b.id!=="note").map(b=>b.id)})
    if(!parsed.success){setNotice("Choose a block and use short plain text for the name, role and typing phrase.");return}
    const list=[parsed.data,...readDesigns().filter(d=>d.name!==parsed.data.name)].slice(0,12)
    try{localStorage.setItem("gitfaces_designs",JSON.stringify(list));setSaved(list);setNotice("Layout saved on this device.")}catch{setNotice("Browser storage is unavailable.")}
  }
  function enable(id:BlockId){if(tab!=="both")setTab("preview");
    if(id==="repos")requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector("#preview .markdown-body table, #preview .markdown-body ul:last-of-type")?.scrollIntoView({block:"nearest"})))
    setBlocks(prev=>prev.map(b=>b.id===id?{...b,enabled:true}:b))}

  const [copied, setCopied] = useState(false);
  const [failure,setFailure]=useState("")
  async function loadUser(raw: string) {
    const clean = sanitizeUsername(raw);
    if (!clean) {
      setFailure("Enter a valid GitHub username.");
      return;
    }
    setFailure("");setLoading(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw Error(
          data?.error ||
            "Could not load this GitHub account. Check the username and try again.",
        );
      }
      setProfile(data as ProfileData);
      syncProfile(data.login);
      setSelected([]);
      setSelectedSkills((data as ProfileData).languages.map(l=>({JavaScript:"js",TypeScript:"ts",Python:"py"}[l.name]||l.name.toLowerCase())).filter(id=>SKILL_CHOICES.some(x=>x.id===id)));
      setEmail("");setTwitter("");setLinkedin("");setWebsite(data.blog||"");pin("");setBio(data.bio||"");setWorkingOn(data.repos[0]?.name||"");
    } catch (err) {
      setFailure(
        err instanceof Error && err.message
          ? err.message
          : "Could not load this GitHub account. Check the username and try again.",
      );
    } finally {
      setLoading(false);
    }
  }



  function toggleBlock(id: BlockId) {
    if(id==="imported"&&!imported){pickPanel("import");return}
    if(id==="note"&&!note){pickPanel("content");return}
    if(blocks.find(b=>b.id===id)?.enabled&&active.length===1){setNotice("Keep one section or add another first.");return}
    setTab("preview");setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b)));
  }

  function toggleSkill(id: string) {
    enable("skills");setSelectedSkills((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const [baseUrl,setBaseUrl]=useState("")
  useEffect(()=>setBaseUrl(window.location.origin),[])


  const widgetQ=(path:string)=>(cardColor&&!autoDarkLight?"&theme="+encodeURIComponent(cardColor):"")+(path.includes("/pin/")&&profile.repos.some(r=>r.name===pinName)?"&repo="+encodeURIComponent(pinName):"")
  const makeImgTag = (path: string, alt: string, extraQuery = "") => {
    const width=path.startsWith("/api/widget/")?' width="820"':' width="100%"'
    const extra=(path.startsWith("/api/widget/")?widgetQ(path):"")+extraQuery
    if (!autoDarkLight) {
      return `<img${width} src="${baseUrl}${path}?palette=${palette}&accent=${accent}${extra}" alt="${alt}" />`;
    }
    return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${baseUrl}${path}?palette=dark&accent=${accent}${extra}" />\n  <source media="(prefers-color-scheme: light)" srcset="${baseUrl}${path}?palette=warm&accent=${accent}${extra}" />\n  <img${width} alt="${alt}" src="${baseUrl}${path}?palette=${palette}&accent=${accent}${extra}" />\n</picture>`;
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
        case "insight":parts.push('<p align="center">\n  '+makeImgTag("/api/skin/insight-"+recipe(heroSlug).type+"/"+encodeURIComponent(profile.login)+".svg","GitHub activity")+'\n</p>');break
        case "hero":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/skin/${heroSlug}/${encodeURIComponent(profile.login)}.svg`, `${escapeXml(profile.name)} banner`)}\n</p>`,
          );
          break;
        case "typing":
          parts.push(
            `<p align="center">\n  ${makeImgTag(`/api/widget/typing/${encodeURIComponent(profile.login)}.svg`, escapeXml(typingLine), `&text=${encodeURIComponent(typingLine)}`)}\n</p>`,
          );
          break;
        case "about":
          parts.push(
            ["### About",customRole?`**${escapeXml(profile.name)}**${customRole?" — "+customRole:""}`:"",bio,workingOn?"Currently working on **"+workingOn+"**":"",profile.location?"Location · "+escapeXml(profile.location):""].filter(Boolean).join("\n\n"),
          );
          break;
        case "social": {
          const pills: string[] = [];
          pills.push(
            `[![GitHub](https://img.shields.io/badge/GitHub-${encodeURIComponent(profile.login)}-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/${profile.login})`,
          );
          let site = ""
          try {
            const input = website.trim()
            const url = new URL(/^[a-z]+:/i.test(input) ? input : "https://" + input)
            if (/^https?:$/.test(url.protocol) && !url.username && !url.password)
              site = url.href.replaceAll("(", "%28").replaceAll(")", "%29")
          } catch { /* Omit incomplete links while typing. */ }
          const xHandle = twitter.trim().replace(/^(?:https?:\/\/)?(?:www\.)?(?:twitter|x)\.com\//i,"").replace(/^@/,"").split(/[/?#]/)[0]
          const inHandle = linkedin.trim().replace(/^(?:(?:https?:\/\/)?(?:www\.)?linkedin\.com\/)?in\//i,"").split(/[/?#]/)[0]
          if (site)
            pills.push(
              `[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-C4572B?style=for-the-badge&logo=vercel&logoColor=white)](${site})`,
            );
          if (/^[a-z0-9_]+$/i.test(xHandle))
            pills.push(
              `[![X](https://img.shields.io/badge/X-@${encodeURIComponent(xHandle)}-0A0A0A?style=for-the-badge&logo=x&logoColor=white)](https://x.com/${xHandle})`,
            );
          if (/^[a-z0-9_-]+$/i.test(inHandle))
            pills.push(
              `[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/${inHandle})`,
            );
          if (/^[^\s@]+@[^\s@]+$/.test(email.trim()))
            pills.push(
              `[![Email](https://img.shields.io/badge/Email-Say%20Hi-2F8F4E?style=for-the-badge&logo=gmail&logoColor=white)](mailto:${encodeURIComponent(email.trim()).replace("%40","@").replaceAll("(", "%28").replaceAll(")", "%29")})`,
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
        case "focus":parts.push(focusSection(profile));break
        case "repos":
          parts.push(projectSection(profile,format,selected))
          break
        case "whoami":
          parts.push(
            `### whoami\n\n\`\`\`ts\nconst ${profile.login.replace(/[^a-zA-Z0-9_]/g, "_")}: Developer = {\n  name:      "${profile.name}",\n  role:      "${customRole}",\n  location:  "${profile.location || "Earth"}",\n  currently: "${workingOn}",\n  stack:     [${profile.languages.slice(0, 5).map((l) => `"${l.name}"`).join(", ")}],\n  mantra:    "${mantra}"\n};\n\`\`\``,
          );
          break;
        case "diagram":parts.push(workflowDiagram());break
        case "faq":
          parts.push(
            `<details>\n  <summary><strong>More about ${profile.name}</strong></summary>\n\n  - Currently building: ${workingOn}\n  - Best contribution streak: ${profile.contributions.bestStreak} days\n  - Mantra: _${mantra}_\n\n</details>`,
          );
          break;
      }
    }


    return parts.join("\n\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, bio, profile, heroSlug, palette, accent, autoDarkLight, selectedSkills, customRole, typingLine, workingOn, mantra, website, twitter, linkedin, email, baseUrl,note,imported,selected,format,cardColor,pinName]);

  const code=exportCode(markdown,baseUrl)
  const isLocalOrigin = baseUrl.startsWith("http://")
  async function copyMd() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      window.prompt("Copy your Markdown", code)
      return
    }
    setCopied(true)
    setNotice(
      isLocalOrigin
        ? "Copied Markdown. Use Download for GitHub so the gitfaces/ images live in your repo."
        : "Copied Markdown. Warning: Copy depends on this server — use Download for GitHub so images live in your repo.",
    )
    setTimeout(() => setCopied(false), 1600)
  }

  function downloadMd() {
    const blob = new Blob([code], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
    setNotice(
      isLocalOrigin
        ? "Downloaded README.md only. Use Download for GitHub to include gitfaces/ images."
        : "Downloaded README.md. Warning: image links depend on this server — use Download for GitHub instead.",
    )
  }

  useEffect(()=>{if(!notice)return
    const timer=setTimeout(()=>setNotice(""),3200)
    return ()=>clearTimeout(timer)
  },[notice])
  const active=blocks.filter(b=>b.enabled)
  const chosen=active.find(b=>b.id===selectedBlock)||active[0]
  const position=active.indexOf(chosen)
  const enabledCount=active.length
  const controls=[
    {id:"layouts",name:"Layouts",icon:PanelsTopLeft},{id:"components",name:"Sections",icon:Layers},{id:"themes",name:"Banners",icon:Images},
    {id:"content",name:"Text & links",icon:Type},{id:"stack",name:"Skills",icon:Boxes},
    {id:"projects",name:"Projects",icon:FolderGit2},
    {id:"import",name:"Import",icon:Import}
  ] as const

  return (
    <div className="desk" data-preview={showPreview} data-wide={expanded} data-ai={aiOpen} data-chat={mobileAi}>
      <div className="deskHead">
       <Link className="brand" href="/"><img width="32" height="32" src="/face.svg" alt=""/>GitFaces</Link>
       <StudioMode login={profile.login}/><ThemeSwitch/>
       <div className="canvasTools">
       <button aria-label="Desktop canvas" aria-pressed={!phone} onClick={()=>device(false)}><Monitor size={17}/></button>
       <button aria-label="Mobile canvas" aria-pressed={phone} onClick={()=>device(true)}><Smartphone size={17}/></button>
       <select aria-label="Canvas zoom" value={zoom} onChange={e=>scale(+e.target.value)}>{[60,80,100,120,150].map(n=><option value={n} key={n}>{n}%</option>)}</select>
       <button aria-label={expanded?"Back to editing":"Full preview"} onClick={()=>expand(!expanded)}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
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
            aria-label="GitHub username" placeholder="github-username"
            className="flex-1 min-w-0 py-2 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
          />
          <button type="submit" disabled={loading} className="bg-[var(--ink)] text-white px-4 text-[13px] font-medium cursor-pointer">
            {loading ? "Loading…" : "Load"}
          </button>
        </form>
        <DraftButton kind="studio" login={profile.login} content={{bio,format,heroSlug,cardColor,pinName,palette,accent,autoDarkLight,order:active.map(b=>b.id),selectedSkills,customRole,typingLine,workingOn,mantra,website,twitter,linkedin,email,selected,note,imported}} restore={content=>{
          const d=studio.parse(content)
          setBio(d.bio??profile.bio??"");setFormat(layoutOf(d.format));setHeroSlug(d.heroSlug);recolor(d.cardColor);pin(d.pinName);setPalette(d.palette);setAccent(d.accent);setAutoDarkLight(d.autoDarkLight)
          setSelectedSkills(d.selectedSkills);setCustomRole(d.customRole);setTypingLine(d.typingLine);setWorkingOn(d.workingOn);setMantra(d.mantra);setWebsite(d.website);setTwitter(d.twitter);setLinkedin(d.linkedin);setEmail(d.email);setSelected(d.selected);setNote(d.note);setImported(d.imported);setRaw(d.imported)
          setBlocks(DEFAULT_BLOCKS.map(b=>({...b,enabled:d.order.includes(b.id)})).sort((a,b)=>(a.enabled?d.order.indexOf(a.id):999)-(b.enabled?d.order.indexOf(b.id):999)))
        }}/>
        <PublishReadme username={profile.login} markdown={markdown}/>
      </div>
      {failure&&<p role="alert">{failure}</p>}
      {notice&&<p className="layoutNotice" role="status">{notice}</p>}
      <div className="editor">
        <nav className="toolRail" aria-label="Studio tools">
          {controls.map(({id,name,icon:Icon})=><button key={id} aria-pressed={editorPane===id&&(!isNarrow||(!mobileAi&&!showPreview))} onClick={()=>pickPanel(id)}><Icon size={20}/>{name}</button>)}
          <button aria-label="Design with AI" aria-pressed={isNarrow?mobileAi:aiOpen} onClick={toggleChat}><Sparkles size={20}/>AI</button>
          <button className="switchView" aria-pressed={showPreview} onClick={()=>{setMobileAi(false);openAi(false);setShowPreview(!showPreview)}}><Monitor size={20}/>{showPreview?"Edit":"Preview"}</button>
        </nav>
        <section id="choices" ref={rail}>
          <div className="panelHeading">{controls.find(x=>x.id===editorPane)?.name}<small>{enabledCount} active</small></div>
          {editorPane==="layouts"&&<LayoutPicker login={profile.login} apply={applyLayout} current={designName}/>}
          {editorPane==="themes"&&<div className="bannerShelf"><input className="field" type="search" aria-label="Search banners" value={bannerQuery} onChange={e=>searchBanners(e.target.value)} placeholder="Find a banner…"/>
          {!README_SKINS.some(s=>s.name.toLowerCase().includes(bannerQuery.toLowerCase()))&&<p>No matching banners.</p>}
          {README_SKINS.filter(s=>s.name.toLowerCase().includes(bannerQuery.toLowerCase())).map(s=><button type="button" key={s.slug} aria-pressed={heroSlug===s.slug} onClick={()=>{
            setHeroSlug(s.slug);enable("hero");setPalette(s.previewTheme);setAccent(recipe(s.slug).accent);setShowPreview(true)
          }}><img loading="lazy" alt="" src={"/api/skin/"+s.slug+"/"+profile.login+".svg?palette="+s.previewTheme+"&still=1"}/>{s.name}</button>)}</div>}
          {editorPane==="projects"&&<><label><input type="checkbox" checked={active.some(b=>b.id==="repos")} onChange={()=>toggleBlock("repos")}/> Show featured repositories</label>
          <ProjectOptions profile={profile} layout={format} choose={v=>{enable("repos");setFormat(v)}} selected={selected} select={v=>{setSelected(v);enable("repos")}}/></>}
          {editorPane==="import"&&<ImportPanel user={profile.login} value={raw} change={setRaw} enable={()=>{setImported(raw);setBlocks(prev=>[...prev.filter(b=>b.id==="imported").map(b=>({...b,enabled:true})),...prev.filter(b=>b.id!=="imported")]);setTab("preview");setShowPreview(true);setNotice("Added your Markdown at the top.")}}/>}
          {(editorPane==="components"||editorPane==="themes")&&<details className="colors"><summary>Colors &amp; stats style</summary>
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
                Follow GitHub theme
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {!autoDarkLight&&<ColorPicker theme={cardColor} choose={v=>{recolor(v);if(!active.some(b=>Object.hasOwn(cards,b.id)))enable("stats")}} match/>}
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
                  <i className="paletteDot" style={{background:({light:"#fff",dark:"#121620",terminal:"#135232",warm:"#ead6b4",jewel:"#7334a6"})[p]}}/>{PALETTE_LABELS[p]}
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

          </details>}
          {editorPane === "components" && (
            <div className="grid gap-2">
              <input className="field" aria-label="Search blocks" placeholder="Find a section…" value={filter} onChange={e=>setFilter(e.target.value)}/>
              <div className="sectionScope"><button aria-pressed={!onlyActive} onClick={()=>activeOnly(false)}>All sections</button><button aria-pressed={onlyActive} onClick={()=>activeOnly(true)}>In use ({active.length})</button></div>
              {!blocks.some(b=>(!onlyActive||b.enabled)&&(b.label+" "+b.desc).toLowerCase().includes(filter.toLowerCase()))&&<p>No matching sections.</p>}
              <div className="visualBlocks">{blocks.filter(b=>(!onlyActive||b.enabled)&&(b.label+" "+b.desc).toLowerCase().includes(filter.toLowerCase())).map(block=>(
               <button key={block.id} aria-label={block.label} title={block.desc} aria-pressed={block.enabled} onClick={()=>{toggleBlock(block.id);focusBlock(block.id)}}>
                 <div><SectionArt id={block.id} hero={heroSlug} user={profile.login} palette={palette} accent={accent} theme={cardColor}/></div>
                 <span>{block.label}{block.enabled?<Check size={15}/>:<Plus size={15}/>}</span>
               </button>))}</div>
            </div>
          )}

          {editorPane === "content" && (
            <div className="grid gap-3">
              <label className="designer">About me<textarea value={bio} rows={4} maxLength={4000} placeholder="Write a short introduction" onChange={e=>{setBio(e.target.value);enable("about")}}/></label>
              <label className="designer">Personal note<textarea rows={4} value={note} onChange={e=>{setNote(e.target.value);enable("note")}} placeholder="Write a section in Markdown"/></label>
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
                    onChange={(e) => {f.set(e.target.value);enable(f.set===setTypingLine?"typing":[setWebsite,setTwitter,setLinkedin,setEmail].includes(f.set)?"social":f.set===setMantra?"faq":"about")}}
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
                      key={sk.id} aria-pressed={active} data-skill={sk.id}
                      type="button"
                      onClick={() => toggleSkill(sk.id)}
                      className={`px-2.5 py-1 rounded-[2px] text-[12px] font-mono border cursor-pointer ${
                        active
                          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                          : "border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--ink)]"
                      }`}
                    >
                      <img loading="lazy" src={"https://skillicons.dev/icons?i="+sk.id} height="18" width="18" alt="" onError={e=>{e.currentTarget.hidden=true}}/>{sk.label}{active&&<Check size={14}/>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <details className="designer savedLayouts"><summary>Save or reuse a layout</summary>
          <p>Remember the block order, project layout, theme, role and typing phrase on this device. Imported text, links and keys are excluded.</p>
          <input aria-label="Layout name" value={designName} onChange={e=>setDesignName(e.target.value)} maxLength={50}/>
          <button className="btn-secondary" onClick={saveDesign}>Save layout</button>
          {saved.map(d=><button key={d.name} className="btn-secondary" onClick={()=>applyLayout(d)}>{d.name}</button>)}
          </details>
        </section>

        <section id="preview">
          <div className="canvasBar">
            <strong>README.md</strong>
            <button aria-pressed={tab==="preview"} onClick={()=>setTab("preview")}>Preview</button>
            <button aria-pressed={tab==="code"} onClick={()=>setTab("code")}>Code</button>
            <button aria-pressed={tab==="both"} onClick={()=>setTab("both")}>Split</button>
            <button aria-label="Edit featured repositories" title="Edit featured repositories" onClick={()=>{focusBlock("repos");pickPanel("projects");enable("repos")}}><Boxes size={16}/></button>
            <button aria-label="Copy Markdown" title="Copy Markdown (depends on server or ZIP images)" onClick={copyMd}>{copied?<Check size={16}/>:<Copy size={16}/>}</button>
            <button aria-label="Download README.md" title="Download Markdown only" onClick={downloadMd}><Download size={16}/></button>
            <button className="aiToggle" aria-label="Toggle AI panel" aria-pressed={aiOpen} onClick={toggleChat}><PanelRight size={16}/></button>
          </div>
          {tab !== "preview" && (
            <div className="codeBanner" role="note">
              <span>
                {isLocalOrigin
                  ? "This Markdown uses local gitfaces/ paths. Use Download for GitHub to get the image files and daily workflow."
                  : "Warning: Copy depends on this server being online. Use Download for GitHub so images live in your own repo."}
              </span>
              <button type="button" onClick={copyMd}>
                {copied ? "Copied ✓" : "Copy Markdown"}
              </button>
            </div>
          )}
          <div className="thin-scroll stageScroll" key={heroSlug}>
            <div className={tab==="both"?"paper sideCode":"paper"} style={{maxWidth:phone?375:tab==="both"?1450:950,zoom:zoom/100}}>
              {tab !== "code" && <ReadmePreview markdown={markdown}/>}{tab !== "preview" && (
                <pre className="codeOutput font-mono text-[12px] leading-[1.6] whitespace-pre-wrap break-words">
                  {code}
                </pre>
              )}
            </div>
          </div>
        </section>
        <aside className="aiPane" data-floating={floating} hidden={!aiOpen} aria-label="Design chat">
          <button className="popChat" title={floating?"Dock chat":"Expand chat"} aria-label={floating?"Dock chat":"Expand chat"} onClick={()=>popout(!floating)}>{floating?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
          <button className="closeAI" aria-label="Close AI panel" onClick={()=>{openAi(false);setMobileAi(false)}}>✕</button>
          <DesignChat key={profile.login} username={profile.login} apply={applyLayout}/>
        </aside>
        <section className="orderStrip">
          <div><strong>Page order</strong><small>{enabledCount} sections</small>
          <button aria-label="Move selected section left" disabled={position<1} onClick={()=>shift(chosen.id,position-1)}><ChevronLeft size={17}/></button>
          <button aria-label="Move selected section right" disabled={position<0||position===active.length-1} onClick={()=>shift(chosen.id,position+1)}><ChevronRight size={17}/></button>
          <button className="addSection" onClick={()=>pickPanel("components")}><Plus size={15}/> Section</button>
          <Link href={"/templates?u="+profile.login}>All templates ↗</Link></div>
          <div className="orderCards" aria-label="Drag sections to reorder, or select one and use the arrow buttons">{active.map((block,i)=><button key={block.id} draggable aria-pressed={chosen===block}
          onClick={()=>{focusBlock(block.id);setTab("preview")
             if(block.id==="skills")pickPanel("stack")
             else if(block.id==="repos")pickPanel("projects")
             else if(block.id==="hero")pickPanel("themes")
             else if(["note","about","repos","social","typing","whoami","faq"].includes(block.id))pickPanel("content")
             else if(block.id==="imported")pickPanel("import")
             else {pickPanel("components");setFilter(block.label)}
          }}
          onDragStart={e=>e.dataTransfer.setData("text/gitfaces",block.id)}
          onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();shift(e.dataTransfer.getData("text/gitfaces") as BlockId,i)}}>
          <GripVertical size={15}/><small>{i+1}</small>{block.label}</button>)}
          {!active.length&&<span>Choose a section to start your README.</span>}</div>
        </section>
      </div>
    </div>
  )
}
