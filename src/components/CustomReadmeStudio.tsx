"use client";
import {DesignThumbnail} from "./DesignThumbnail"
import {useEditHistory} from "./EditHistory"
import {StudioMode,LayoutPicker,ColorPicker,SectionArt} from "./VisualPicker"
import {DraftButton} from "./Account"
import {ButtonEditor} from "./ButtonEditor"
import {buttonsMarkdown,initialButtons} from "@/lib/profile-buttons"
import {formatSection,type SectionStyle} from "@/lib/section-style"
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
  AlignLeft,AlignCenter,AlignRight,Blocks,BookOpen,Link2,Pencil,Trash2,FileCode2,Eye,Columns2,ChartNoAxesColumn,Layers,Type,Boxes,Import,Sparkles,Images,Monitor,Smartphone,PanelRight,ChevronLeft,ChevronRight,GripVertical,Maximize2,Minimize2,
  PanelsTopLeft,FolderGit2,Plus,
  Check,
  Copy,
  Download,
  SlidersHorizontal,
} from "lucide-react";
import {useAccess} from "./Access"
import {LiveProfile} from "@/components/LiveProfile";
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
import {panelKeys,type Panel} from "@/lib/live-panels"
import {cards} from "@/lib/chart-cards"
import {statsThemes} from "@/lib/stats-themes"
import {profileLayouts} from "@/lib/profile-layouts"
import {savedDesign,readDesigns,type Design} from "@/lib/design"
import { escapeXml } from "@/lib/utils";

type BlockId = Panel | "insight"|"focus"| "cadence"|"reach"|"pin"|"ring"|"overview"|"rhythm"| "snake"|"pulse"|"spotlight"|"imported"| "note"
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
  ...([...panelKeys,"cadence","reach","pin","ring","overview","rhythm"] as const).map(id=>({id,label:cards[id][0],desc:cards[id][1],enabled:false})),
  {id:"spotlight",label:"Project cards",desc:"Three repositories side by side",enabled:false},
  {id:"imported",label:"Imported Markdown",desc:"Edit a file or public README in Import",enabled:false},
  {id:"note",label:"Personal note",desc:"Write your own section in Text",enabled:false},
  { id: "typing", label: "Animated Typing Header", desc: "Looping monospace intro line", enabled: false },
  { id: "about", label: "About & Current Focus", desc: "Short bio, role, location, currently building", enabled: true },
  { id: "social", label: "Link buttons", desc: "Edit labels, colors and destinations in Links", enabled: true },
  { id: "skills", label: "Tech Stack Icons", desc: "Vector grid via skillicons.dev", enabled: true },
  { id: "stats", label: "GitHub stats", desc: "Stars, contributions and active days", enabled: true },
  { id: "streak", label: "Contribution Streak", desc: "Current streak, best streak & total", enabled: true },
  { id: "languages", label: "Most Used Languages", desc: "Real language share bar & breakdown", enabled: true },
  { id: "heatmap", label: "Contribution Heatmap", desc: "Last 40 weeks of contribution density", enabled: false },
  { id: "trophies", label: "Milestone Trophies", desc: "Rank badges for stars, repos & streak", enabled: false },
  {id:"insight",label:"Activity panel",desc:"Match your stats graphic to your banner",enabled:false},
  {id:"focus",label:"Currently building",desc:"Highlight the leading repository",enabled:false},
  { id: "repos", label: "Featured Repositories", desc: "Table, list or cards · choose projects", enabled: true },
  { id: "whoami", label: "whoami Code Block", desc: "TypeScript developer profile snippet", enabled: false },
  { id: "diagram", label: "Mermaid Workflow", desc: "Native GitHub flowchart diagram", enabled: false },
  { id: "faq", label: "Expandable FAQ", desc: "Add a short question and answer", enabled: false },
];

const SKILL_CHOICES = [
  ...Object.entries({vue:"Vue",angular:"Angular",svelte:"Svelte",vite:"Vite",flutter:"Flutter",kotlin:"Kotlin",swift:"Swift",php:"PHP",cs:"C#",dotnet:".NET",django:"Django",fastapi:"FastAPI",express:"Express",spring:"Spring",mysql:"MySQL",sqlite:"SQLite",firebase:"Firebase",supabase:"Supabase",kubernetes:"Kubernetes",azure:"Azure",gcp:"Google Cloud",bash:"Bash",githubactions:"GitHub Actions",pytorch:"PyTorch",tensorflow:"TensorFlow",blender:"Blender",threejs:"Three.js"}).map(([id,label])=>({id,label})),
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
const {session}=useAccess()
return <LiveProfile username={session?.login||props.initialUsername}>{data=><Workbench key={data.login} {...props} data={data}/>}</LiveProfile>
}
function Workbench({data,initialSkin,initialPane,savedName,initialOptions={} }: Props & {data:ProfileData}) {
  const {layout,widget,theme,repo,phrase}=initialOptions
  const [cardColor,recolor]=useState(theme&&Object.hasOwn(statsThemes,theme)?theme:"")
  const [pinName,pin]=useState(repo||"")
  const profile=data
  const [palette, setPalette] = useState<PaletteId>(Object.keys(PALETTE_LABELS).find(k=>k===initialOptions.palette) as PaletteId||README_SKINS.find(s=>s.slug===initialSkin)?.previewTheme||"dark");
  const [accent, setAccent] = useState<AccentId>(ACCENT_TOKENS.find(t=>t.id===initialOptions.accent)?.id||recipe(initialSkin||"afterglow").accent);
  const [autoDarkLight, setAutoDarkLight] = useState(false);
  const [heroSlug, setHeroSlug] = useState(README_SKINS.find(s=>s.slug===initialSkin)?.slug||"afterglow");
  const [blocks, setBlocks] = useState<BlockConfig[]>(()=>{
    const ids=recipe(heroSlug).sections
    return DEFAULT_BLOCKS.map(b=>({...b,enabled:ids.includes(b.id)})).sort((a,b)=>(a.enabled?ids.indexOf(a.id):100)-(b.enabled?ids.indexOf(b.id):100))
  });
  const [skillQuery,filterSkills]=useState("")
  const [selectedSkills, setSelectedSkills] = useState<string[]>(()=>data.languages.map(l=>({JavaScript:"js",TypeScript:"ts",Python:"py"}[l.name]||l.name.toLowerCase())).filter(id=>SKILL_CHOICES.some(x=>x.id===id)));

  // Editable custom text fields
  const [bio,setBio]=useState(data.bio||data.name)
  const [customRole, setCustomRole] = useState("");
  const [typingLine, setTypingLine] = useState("Building fast web apps and developer tools.");
  const [workingOn, setWorkingOn] = useState("");
  const [mantra, setMantra] = useState("Make useful things, then make them clear.");
  const [buttons,setButtons]=useState(()=>initialButtons(data.login,data.blog));
  const [editButtons,showButtons]=useState(false);


  const [showPreview,setShowPreview]=useState(Boolean(initialSkin||widget))
  const [expanded,expand]=useState(false)
  const [phone,device]=useState(false)
  const [zoom,scale]=useState(100)
  const [floating,popout]=useState(false)
  const [aiOpen,openAi]=useState(initialPane==="ai")
  const [dropTarget, setDropTarget] = useState<BlockId>();
  const [mobileAi,setMobileAi]=useState(initialPane==="ai")
  const [isNarrow, setIsNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 949px)")
    if (window.matchMedia("(min-width: 1500px)").matches && !initialPane) openAi(true)
    const sync = () => setIsNarrow(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])
  function toggleChat(){
    const next=isNarrow?!mobileAi:!aiOpen
    openAi(next);setMobileAi(next)
    if(next){expand(false);setShowPreview(false)}else popout(false)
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
    inspect(undefined);widgets(false);setEditorPane(panel);setCategory("All");setFilter("");activeOnly(false);setMobileAi(false);if(isNarrow)openAi(false);setShowPreview(false);expand(false)
    rail.current?.scrollTo(0,0)
  }
  function shift(id:BlockId,to:number){
    const visible=blocks.filter(b=>b.enabled)
    const index=visible.findIndex(b=>b.id===id)
    const item=blocks.find(b=>b.id===id)
    if(!item||to<0||to>visible.length)return
    if(index<0){
      if((id==="imported"&&!imported)||(id==="note"&&!note)){toggleBlock(id);return}
      visible.splice(to,0,{...item,enabled:true})
    }else visible.splice(to,0,...visible.splice(index,1))
    setBlocks([...visible,...blocks.filter(b=>!b.enabled&&b.id!==id)])
    focusBlock(id);setTab("preview")
    requestAnimationFrame(()=>document.querySelector(".orderCards [aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"}))
  }

  const [tab, setTab] = useState<"preview" | "code" | "both">("preview");
  const [editorPane, setEditorPane] = useState<"layouts"|"components" | "content" | "stack"|"themes"|"import"|"projects">(initialPane==="import"?"import":initialSkin||widget?"components":"layouts");
  const [raw,setRaw]=useState("")
  const [imported,setImported]=useState("")
  const [note,setNote]=useState("")
  const [filter,setFilter]=useState("")
  const [bannerQuery,searchBanners]=useState("")
  const [onlyActive,activeOnly]=useState(false)
  const [category,setCategory]=useState("All")
  const [bannerLimit,moreBanners]=useState(8)
  const banners=README_SKINS.filter(s=>s.name.toLowerCase().includes(bannerQuery.trim().toLowerCase()))
  const groupFor=(id:BlockId)=>["snake","rover","moth","skyline","pulse","heatmap","typing"].includes(id)?"Motion":
    ["repos","pin","spotlight","dispatch","compare","reach","focus"].includes(id)?"Projects":
    Object.hasOwn(cards,id)||id==="insight"?"Metrics":"Profile"
  const [widgetsOnly,widgets]=useState(false)
  const visibleBlocks=blocks.filter(b=>(!widgetsOnly||Object.hasOwn(cards,b.id))&&(!onlyActive||b.enabled)&&(category==="All"||groupFor(b.id)===category)&&(b.label+" "+b.desc).toLowerCase().includes(filter.trim().toLowerCase()))
  const [saved,setSaved]=useState<Design[]>([])
  const [designName,setDesignName]=useState("My layout")
  const [notice,setNotice]=useState("")
  const [format,setFormat]=useState(layoutOf(initialOptions.format||recipe(heroSlug).layout))
  const [selected,setSelected]=useState<string[]>(()=>initialOptions.projects?.split(",").filter(n=>data.repos.some(r=>r.name===n)).slice(0,6)||[])

  function applyLayout(layout:Design & {theme?:string;repo?:string;format?:string}){
    if(layout.format)setFormat(layoutOf(layout.format))
    recolor(layout.theme&&Object.hasOwn(statsThemes,layout.theme)?layout.theme:"")
    pin(layout.repo||"")
    setDesignName(layout.name)
    setHeroSlug(layout.hero);setAccent(layout.accent);setPalette(layout.palette)
    if(layout.role)setCustomRole(layout.role);if(layout.phrase)setTypingLine(layout.phrase);setTab("preview");setFilter("")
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
    setBlocks(prev=>prev.some(b=>b.id===id&&b.enabled)?prev:prev.map(b=>b.id===id?{...b,enabled:true}:b))}

  const [copied, setCopied] = useState(false);
  function toggleBlock(id: BlockId) {
    if(!active.some(b=>b.id===id)&&id==="imported"&&!imported){pickPanel("import");return}
    if(!active.some(b=>b.id===id)&&id==="note"&&!note){showButtons(false);pickPanel("content");return}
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

  const [sectionStyles,styleSections]=useState<Record<string,SectionStyle>>({})
  const [editing,inspect]=useState<BlockId>()
  const settings=editing?sectionStyles[editing]||{}:{}
  function updateSection(value:SectionStyle){
    if(editing)styleSections(prev=>({...prev,[editing]:{...prev[editing],...value}}))
  }
  const sections = useMemo(() => {
    const parts: string[] = [];
    const content: {block:BlockConfig; text:string}[]=[];

    for (const block of blocks) {
      if (!block.enabled) continue;
      parts.length=0;
      switch (block.id) {
        case "rover":case "moth":case "skyline":case "delta":case "dispatch":case "compare":case "calendar":case "current":
        case "cadence":case "reach":case "pin":case "overview":case "ring":case "rhythm":case "snake":case "pulse":case "spotlight":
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
          const links=buttonsMarkdown(buttons);
          if(links)parts.push(links);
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
      content.push({block,text:formatSection(parts.join("\n\n"),sectionStyles[block.id],block.id)});
    }
    return content;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionStyles, blocks, bio, profile, heroSlug, palette, accent, autoDarkLight, selectedSkills, customRole, typingLine, workingOn, mantra, buttons, baseUrl,note,imported,selected,format,cardColor,pinName]);

  const markdown=sections.map(s=>s.text).filter(Boolean).join("\n\n")
  const code=exportCode(markdown,baseUrl)

  async function copyMd() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      window.prompt("Copy your Markdown", code)
      return
    }
    setCopied(true)
    setNotice("Live Markdown ready. Paste into your GitHub profile README.")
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
    setNotice("Live Markdown ready. Paste into your GitHub profile README.")
  }

  useEffect(()=>{if(!notice)return
    const timer=setTimeout(()=>setNotice(""),3200)
    return ()=>clearTimeout(timer)
  },[notice])
  const active=blocks.filter(b=>b.enabled)
  const snapshot={sectionStyles,bio,format,heroSlug,cardColor,pinName,palette,accent,autoDarkLight,order:active.map(b=>b.id),selectedSkills,customRole,typingLine,workingOn,mantra,buttons,website:"",twitter:"",linkedin:"",email:"",selected,note,imported}
  function restoreDraft(content:Record<string,unknown>,fromHistory=false){
          const d=studio.parse(content)
          styleSections(d.sectionStyles??{})
          setBio(d.bio??profile.bio??"");setFormat(layoutOf(d.format));setHeroSlug(d.heroSlug);recolor(d.cardColor);pin(d.pinName);setPalette(d.palette);setAccent(d.accent);setAutoDarkLight(d.autoDarkLight)
          setSelectedSkills(d.selectedSkills);setCustomRole(d.customRole);setTypingLine(d.typingLine);setWorkingOn(d.workingOn);setMantra(d.mantra);setButtons(d.buttons??initialButtons(profile.login,d.website,d.twitter,d.linkedin,d.email));setSelected(d.selected);setNote(d.note);setImported(d.imported);if(!fromHistory||d.imported!==imported)setRaw(d.imported)
          setBlocks(DEFAULT_BLOCKS.map(b=>({...b,enabled:d.order.includes(b.id)})).sort((a,b)=>(a.enabled?d.order.indexOf(a.id):999)-(b.enabled?d.order.indexOf(b.id):999)))
  }
  const historyControls=useEditHistory(profile.login,snapshot,(value)=>restoreDraft(value,true))
  const chosen=active.find(b=>b.id===selectedBlock)||active[0]
  const position=active.indexOf(chosen)
  const enabledCount=active.length
  function editSection(id:BlockId) {
    focusBlock(id);if(tab!=="both")setTab("preview")
    if(id==="skills")pickPanel("stack")
    else if(id==="repos")pickPanel("projects")
    else if(id==="hero")pickPanel("themes")
    else if(["note","about","social","typing","whoami","faq"].includes(id)){
      showButtons(id==="social");pickPanel("content")
    }else if(id==="imported")pickPanel("import")
    else {
      pickPanel("components")
      requestAnimationFrame(()=>{const colors=rail.current?.querySelector("details.colors");if(colors instanceof HTMLDetailsElement)colors.open=true})
      setFilter(DEFAULT_BLOCKS.find(block=>block.id===id)?.label||"")
    }
    inspect(id)
    requestAnimationFrame(()=>{
      const current=document.querySelector<HTMLButtonElement>(".orderCards [aria-pressed=true]")
      current?.scrollIntoView({block:"nearest",inline:"nearest"})
      if(!isNarrow)document.getElementById("studio-"+id)?.scrollIntoView({block:"nearest"})
    })
  }
  function trackIcon(id:BlockId){
    if(id==="hero")return Images
    if(id==="social")return Link2
    if(id==="repos"||id==="spotlight"||id==="pin")return FolderGit2
    if(id==="skills")return Boxes
    if(["note","about","typing","whoami","faq","imported"].includes(id))return Type
    return ChartNoAxesColumn
  }
  const controls=[
    {id:"layouts",name:"Templates",icon:PanelsTopLeft},{id:"components",name:"Sections",icon:Layers},{id:"themes",name:"Banners",icon:Images},
    {id:"content",name:"Text",icon:Type},{id:"stack",name:"Skills",icon:Boxes},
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
       <div className="deskHistory">{!isNarrow&&historyControls}</div>
       <Link className="guideShortcut" href="/learn/readme-tutorial" target="_blank" rel="noopener" aria-label="README guide" title="README guide"><BookOpen size={17}/></Link>
        <Link href="/signin" className="studioIdentity" title="Manage profile and saved drafts"><img src={profile.avatarUrl} alt="" width="25" height="25"/>@{profile.login}</Link>
        <DraftButton kind="studio" login={profile.login} content={snapshot} restore={restoreDraft}/>
        <PublishReadme username={profile.login} markdown={markdown}/>
      </div>

      {notice&&<p className="layoutNotice" role="status">{notice}</p>}
      <div className="editor">
        <nav className="toolRail" aria-label="Studio tools">
          {controls.map(({id,name,icon:Icon})=><button key={id} aria-pressed={!widgetsOnly&&editorPane===id&&!(id==="content"&&editButtons)&&(!isNarrow||(!mobileAi&&!showPreview))} onClick={()=>{if(id==="content")showButtons(false);pickPanel(id)}}><Icon size={20}/>{name}</button>)}
          {!isNarrow&&<button aria-label="Components" aria-pressed={widgetsOnly} onClick={()=>{pickPanel("components");widgets(true)}}><Blocks size={20}/>Components</button>}
          <button className="linkShortcut" aria-label="Edit link buttons" aria-pressed={editorPane==="content"&&editButtons&&(!isNarrow||(!mobileAi&&!showPreview))} onClick={()=>editSection("social")}><Link2 size={20}/>Links</button>
          <button aria-label="Design with AI" aria-pressed={isNarrow?mobileAi:aiOpen} onClick={toggleChat}><Sparkles size={20}/>AI</button>
          <button className="switchView" aria-pressed={showPreview} onClick={()=>{setMobileAi(false);openAi(false);setShowPreview(!showPreview)}}><Monitor size={20}/>{showPreview?"Edit":"Preview"}</button>
        </nav>
        <section id="choices" ref={rail}>
          <div className="panelHeading">{widgetsOnly?"Components":editorPane==="content"&&editButtons?"Link buttons":controls.find(x=>x.id===editorPane)?.name}<small>{enabledCount} sections</small><div className="mobileHistory">{isNarrow&&historyControls}</div></div>
          {editing&&active.some(b=>b.id===editing)&&<section className="sectionEdit" aria-label="Edit section">
            <header><b>{active.find(b=>b.id===editing)?.label}</b><button onClick={()=>{inspect(undefined);setFilter("")}}>Done</button></header>
            <label>Section title<input maxLength={80} placeholder="Use original" value={settings.title||""} onChange={e=>updateSection({title:e.target.value})}/></label>
            <div role="group" aria-label="Section alignment">
              {([["left",AlignLeft],["center",AlignCenter],["right",AlignRight]] as const).map(([align,Icon])=>
                <button key={align} aria-label={"Align "+align} title={"Align "+align} aria-pressed={settings.align===align} onClick={()=>updateSection({align})}><Icon size={16}/>{align}</button>)}
            </div>
            {(Object.hasOwn(cards,editing)||editing==="hero"||editing==="insight"||editing==="skills")&&
            <label>Image width · {settings.width?settings.width+"%":"Auto"}<input type="range" min={25} max={100} step={5} value={settings.width??100} onChange={e=>updateSection({width:Number(e.target.value)})}/></label>}
            <label>Caption<input placeholder="Optional text below this section" maxLength={350} value={settings.caption||""} onChange={e=>updateSection({caption:e.target.value})}/></label>
            <footer><button onClick={()=>styleSections(prev=>({...prev,[editing]:{}}))}>Reset style</button>
              <button onClick={()=>{setTab("preview");setShowPreview(true);requestAnimationFrame(()=>document.getElementById("studio-"+editing)?.scrollIntoView({block:"nearest"}))}}>Check alignment</button></footer>
          </section>}
          {editorPane==="layouts"&&<LayoutPicker login={profile.login} apply={applyLayout} current={README_SKINS.find(s=>s.slug===heroSlug)?.name||designName}/>}
          {editorPane==="themes"&&<div className="bannerShelf"><input className="field" type="search" aria-label="Search banners" value={bannerQuery} onChange={e=>{searchBanners(e.target.value);moreBanners(8)}} placeholder="Find a banner…"/>
          {!banners.length&&<p>No matching banners.</p>}
          {banners.slice(0,bannerLimit).map(s=><button type="button" key={s.slug} aria-pressed={heroSlug===s.slug} onClick={()=>{
            setHeroSlug(s.slug);enable("hero");setPalette(s.previewTheme);setAccent(recipe(s.slug).accent);setShowPreview(true)
          }}><DesignThumbnail src={"/api/skin/"+s.slug+"/"+profile.login+".svg?palette="+s.previewTheme+"&accent="+recipe(s.slug).accent+"&still=1"}/>{s.name}</button>)}
          {banners.length>bannerLimit&&<button className="studioMore" onClick={()=>moreBanners(bannerLimit+8)}>Show more banners</button>}</div>}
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
              <div className="sectionScope"><button aria-pressed={!onlyActive&&!widgetsOnly} onClick={()=>pickPanel("components")}>All sections</button>
              {isNarrow&&<button aria-pressed={widgetsOnly} onClick={()=>{pickPanel("components");widgets(true)}}>Components</button>}<button aria-pressed={onlyActive} onClick={()=>{pickPanel("components");activeOnly(true)}}>In use ({active.length})</button></div>
              <div className="studioFilter">{ (widgetsOnly?["All","Motion","Metrics","Projects"]:["All","Motion","Metrics","Projects","Profile"]).map(key=><button key={key} aria-pressed={category===key} onClick={()=>{setCategory(key);setFilter("")}}>{key}</button>)}</div>
              <p className="studioTip">Select to add or edit. Remove with the trash icon in Page order.</p>
              {!visibleBlocks.length&&<button className="studioMore" onClick={()=>{setFilter("");setCategory("All");activeOnly(false);widgets(false)}}>No matching sections · Clear filters</button>}
              <div className="visualBlocks" onDragEnd={()=>setDropTarget(undefined)}>{visibleBlocks.map(block=>(
               <button key={block.id} draggable onDragStart={e=>e.dataTransfer.setData("text/gitfaces",block.id)} aria-label={block.label} title={block.desc} aria-pressed={block.enabled} onClick={()=>{if(block.enabled)editSection(block.id);else{toggleBlock(block.id);focusBlock(block.id)}}}>
                 <div><SectionArt id={block.id} hero={heroSlug} user={profile.login} palette={palette} accent={accent} theme={cardColor}/></div>
                 <span>{block.label}{block.enabled?<Check size={15}/>:<Plus size={15}/>}</span>
               </button>))}</div>
            </div>
          )}

          {editorPane === "content" && (
            <div className="grid gap-3">
              {editButtons ? <>
                <label className="showButtons"><input type="checkbox" checked={active.some(b=>b.id==="social")} onChange={()=>toggleBlock("social")}/> Show buttons in README</label>
                <ButtonEditor buttons={buttons} login={profile.login} update={next=>{setButtons(next);enable("social")}}/>
              </> : <>
              <label className="designer">About me<textarea value={bio} rows={4} maxLength={4000} placeholder="Write a short introduction" onChange={e=>{setBio(e.target.value);enable("about")}}/></label>
              <label className="designer">Personal note<textarea maxLength={5000} rows={4} value={note} onChange={e=>{setNote(e.target.value);enable("note")}} placeholder="Write a section in Markdown"/></label>
              {[
                { label: "Role / headline", val: customRole, set: setCustomRole },
                { label: "Animated typing phrase", val: typingLine, set: setTypingLine },
                { label: "Currently working on", val: workingOn, set: setWorkingOn },
                { label: "Mantra / quote", val: mantra, set: setMantra },
              ].map((f) => (
                <label key={f.label} className="grid gap-1">
                  <span className="micro-label text-[var(--ink-mute)]">{f.label}</span>
                  <input
                    maxLength={f.set===setTypingLine?100:5000}
                    value={f.val}
                    onChange={(e) => {f.set(e.target.value);enable(f.set===setTypingLine?"typing":f.set===setMantra?"faq":"about")}}
                    placeholder={f.label}
                    className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-2 text-[13px] focus:border-[var(--ink)] focus:outline-none"
                  />
                </label>
              ))}</>}
            </div>
          )}

          {editorPane === "stack" && (
            <div className="grid gap-3">
              <input className="field" aria-label="Search skills" placeholder="Search skills" type="search" value={skillQuery} onChange={e=>filterSkills(e.target.value)}/>
              <p className="text-[12px] text-[var(--ink-soft)]">
                {selectedSkills.length} skills selected
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_CHOICES.filter(sk=>sk.label.toLowerCase().includes(skillQuery.trim().toLowerCase())).map((sk) => {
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
            <strong>{copied?"Copied ✓":"README.md"}</strong>
            <button aria-pressed={tab==="preview"} onClick={()=>setTab("preview")}><Eye size={15}/>Preview</button>
            <button aria-pressed={tab==="code"} onClick={()=>setTab("code")}><FileCode2 size={15}/>Code</button>
            <button aria-pressed={tab==="both"} onClick={()=>setTab("both")}><Columns2 size={15}/>Split</button>
            <button aria-label="Edit featured repositories" title="Edit featured repositories" onClick={()=>{editSection("repos");enable("repos")}}><FolderGit2 size={16}/></button>
            <button aria-label="Copy Markdown" title="Copy live README for GitHub" onClick={copyMd}>{copied?<Check size={16}/>:<Copy size={16}/>}<span className="liveAction">{copied?"Copied":"Copy live"}</span></button>
            <button aria-label="Download README.md" title="Download Markdown only" onClick={downloadMd}><Download size={16}/></button>
            <button className="aiToggle" aria-label="Toggle AI panel" aria-pressed={aiOpen} onClick={toggleChat}><PanelRight size={16}/></button>
          </div>

          <div className="thin-scroll stageScroll" key={heroSlug}>
            <div className={tab==="both"?"paper sideCode":"paper"} style={{maxWidth:phone?375:tab==="both"?1450:950,zoom:zoom/100}}>
              {tab!=="code" && (expanded ? <ReadmePreview markdown={markdown}/> :
              <div className="editableSheet">{sections.map(({block,text})=>
                <section className="sheetBlock" key={block.id} id={"studio-"+block.id} data-current={selectedBlock===block.id}
                  onDoubleClick={e=>{if(!(e.target as Element).closest("a,button,summary"))editSection(block.id)}}>
                  <button className="blockEdit" aria-label={"Edit section "+block.label} onClick={()=>editSection(block.id)}><Pencil size={13}/>{block.label}</button>
                  {text?<ReadmePreview markdown={text}/>:<button className="emptySection" onClick={()=>editSection(block.id)}><Plus size={15}/>Add {block.label}</button>}
                </section>
              )}</div>)}{tab !== "preview" && (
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
        <section className="orderStrip" onDragEnd={()=>setDropTarget(undefined)}>
          <div><strong>Page order</strong><small>{enabledCount} sections</small>
          <button aria-label="Move selected section left" disabled={position<1} onClick={()=>shift(chosen.id,position-1)}><ChevronLeft size={17}/></button>
          <button aria-label="Move selected section right" disabled={position<0||position===active.length-1} onClick={()=>shift(chosen.id,position+1)}><ChevronRight size={17}/></button>
          <button aria-label="Edit selected section" disabled={!chosen} onClick={()=>editSection(chosen.id)}><Pencil size={15}/></button>
          <button className="addSection" onClick={()=>pickPanel("components")}><Plus size={15}/> Section</button>
          <button aria-label="Remove selected section" disabled={!chosen||active.length===1} title="Remove selected section" onClick={()=>{toggleBlock(chosen.id);focusBlock(active[position?position-1:1].id)}}><Trash2 size={16}/></button>
          <Link target="_blank" rel="noopener" href={"/templates?u="+profile.login}>All templates ↗</Link></div>
          <div className="orderCards" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();shift(e.dataTransfer.getData("text/gitfaces") as BlockId,active.length)}} aria-label="Drag sections to reorder, or select one and use the arrow buttons">{active.map((block,i)=>{
            const Icon=trackIcon(block.id)
            return <button key={block.id} draggable aria-pressed={chosen===block} data-drop={dropTarget===block.id}
            data-group={Icon===Type?"text":Icon===ChartNoAxesColumn?"stats":Icon===Link2?"links":"media"}
            onClick={()=>editSection(block.id)}
            onDragStart={e=>e.dataTransfer.setData("text/gitfaces",block.id)}
            onDragOver={e=>{e.preventDefault();setDropTarget(block.id)}}
            onDragLeave={()=>setDropTarget(undefined)}
            onDrop={e=>{e.preventDefault();e.stopPropagation();setDropTarget(undefined);shift(e.dataTransfer.getData("text/gitfaces") as BlockId,i)}}>
              <GripVertical size={14}/><Icon size={16}/><span>{block.label}</span><small>{String(i+1).padStart(2,"0")}</small>
            </button>
          })}
          {!active.length&&<span>Choose a section to start your README.</span>}</div>
        </section>
      </div>
    </div>
  )
}
