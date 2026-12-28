"use client";

import {DesignThumbnail} from "@/components/DesignThumbnail"
import {README_SKINS} from "@/lib/skin-catalog"
import {useAccess} from "@/components/Access"
import {recipe} from "@/lib/collections"
import {ReadmePreview} from "@/components/ReadmePreview"
import {exportCode} from "@/lib/portable"
import { useEffect,useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { buildReadmeMarkdown } from "@/lib/readme-markdown";
import {PublishReadme} from "@/components/PublishReadme";
import type {ProfileData} from "@/lib/types";
import type { AccentId, PaletteId } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

export default function ReadmeAgentPage() {
  const {session}=useAccess()
  const [prompt, setPrompt] = useState("A minimal README with my projects and a workflow diagram");
  const [username, setUsername] = useState(session?.login||"");
  useEffect(()=>{if(session?.login)return;try{setUsername(JSON.parse(localStorage.getItem("gitfaces_session")||"null")?.login||"")}catch{}},[])

  const [choice,choose]=useState("")
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const [status,setStatus]=useState("")
  const [login,setLogin]=useState("")
  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(username);
    if(!clean){setStatus("Enter a GitHub username first.");return}
    let profile:ProfileData
    setOutput("")
    setStatus("Loading GitHub profile…")
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) throw Error(data?.error || "Could not load this GitHub account.");
      profile = data;
      setLogin(profile.login)
      setStatus("")
    } catch (err) {
      setStatus(
        err instanceof Error && err.message
          ? err.message
          : "Could not load this GitHub account. Check the username and try again.",
      );
      return;
    }

    const lower = prompt.toLowerCase();
    let slug = "recruiter-ready";
    let palette: PaletteId = "warm";
    let accent: AccentId = "copper";

    if (lower.includes("terminal") || lower.includes("crt") || lower.includes("cli")) {
      slug = "crt-terminal";
      palette = "terminal";
      accent = "green";
    } else if (lower.includes("pixel") || lower.includes("room") || lower.includes("cozy")) {
      slug = "pixel-studio";
      palette = "dark";
    } else if (lower.includes("city") || lower.includes("skyline")) {
      slug = "contribution-city";
      palette = "warm";
    } else if (lower.includes("galaxy") || lower.includes("space")) {
      slug = "repo-galaxy";
      palette = "jewel";
      accent = "purple";
    }

    const design=README_SKINS.find(s=>s.slug===choice)
    if(design){
      slug=design.slug
      palette=design.previewTheme
      accent=recipe(slug).accent
    }
    const md = buildReadmeMarkdown({
      profile,
      slug,
      palette,
      accent,
      baseUrl: typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
      sections: Array.from(new Set([
        ...recipe(slug).sections,
        ...(lower.includes("snake") ? ["snake"] : []),
        ...(/diagram|mermaid|flow/.test(lower) ? ["diagram"] : []),
        ...(/building|current/.test(lower) ? ["focus"] : [])
      ])),
      layout: recipe(slug).layout,
    });

    setOutput(md);
  }

  const code=typeof window==="undefined"?"":exportCode(output,location.origin)
  return (
    <div className="agentPage mx-auto max-w-[1040px] px-5 sm:px-8 pt-24 pb-20 grid gap-8">
      <div className="grid gap-2 border-b border-[var(--hairline)] pb-8">
        <span className="micro-label text-[var(--accent)]">Tool · Agent</span>
        <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.05]">
          README Agent
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)]">
          Use keywords to pick a template and generate Markdown from your GitHub profile.
        </p>
      </div>


      <form onSubmit={generate} className="hairline-card p-6 grid gap-4 min-w-0">
        <div className="flex items-center justify-between gap-3 flex-wrap"><strong>Banner style</strong>
          <select className="agentSelect" aria-label="Banner style" value={choice} onChange={e=>choose(e.target.value)}>
            <option value="">Match my description</option>
            {README_SKINS.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </div>
        <div className="agentDesigns">
          {["solar-flare","prism-steps","pixel-studio","repo-galaxy"].map(id=>{
            const item=README_SKINS.find(s=>s.slug===id)
            if(!item)return null
            return <button key={id} type="button" aria-pressed={choice===id} onClick={()=>choose(choice===id?"":id)}>
              <DesignThumbnail src={"/api/skin/"+id+"/"+encodeURIComponent(login||session?.login||"octocat")+".svg?palette="+item.previewTheme+"&accent="+recipe(id).accent+"&still=1"}/>
              {item.name}
            </button>
          })}
        </div>
        <div className="grid sm:grid-cols-[220px_1fr] gap-4">
          <div className="grid gap-1.5">
            <label htmlFor="agent-user" className="micro-label text-[var(--ink-mute)]">
              GitHub username
            </label>
            <input
              id="agent-user"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border border-[var(--ink)] rounded-[3px] px-3 py-2 font-mono text-[13px] bg-transparent"
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="agent-prompt" className="micro-label text-[var(--ink-mute)]">
              Describe the README you want
            </label>
            <input
              id="agent-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Retro CRT terminal README showing my Rust repos…"
              className="border border-[var(--ink)] rounded-[3px] px-3 py-2 text-[14px] bg-transparent"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-[var(--ink-mute)]">
            Try mentioning &ldquo;terminal&rdquo;, &ldquo;pixel room&rdquo;, &ldquo;city&rdquo;, &ldquo;galaxy&rdquo;, or &ldquo;diagram&rdquo;.
          </p>
          <button disabled={status.startsWith("Loading")} type="submit" className="btn-primary text-[13px]">
            <Sparkles className="w-3.5 h-3.5" /> Build README live
          </button>
        </div>
      </form>

      {status&&<p role="status">{status}</p>}
      {output && (
        <div className="flex flex-wrap items-center gap-3">
          <PublishReadme username={login} markdown={output} />
          <span className="text-[12px] text-[var(--ink-mute)]">
            Copy the Markdown for hosted graphics or download a ZIP to keep the images in your repository.
          </span>
        </div>
      )}
      {output && (<>
        <div id="preview" className="min-w-0 overflow-auto"><ReadmePreview markdown={output}/></div>
        <details className="min-w-0"><summary className="cursor-pointer py-3">View Markdown</summary>
        <div className="rounded-[4px] border border-[#2B313A] bg-[#0D1117] text-[#E6EDF3] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#161B22] border-b border-[#2B313A]">
            <span className="font-mono text-[12px] text-[#8B949E]">Generated README.md</span>
            <button
              type="button"
              onClick={async () => {
                try{await navigator.clipboard.writeText(code)}catch{setStatus("Clipboard access failed. Select and copy the code below.");return}
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 border border-[#30363D] rounded-[3px] hover:bg-[#30363D] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#3FB950]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="p-5 font-mono text-[12px] leading-[1.6] whitespace-pre-wrap break-words text-[#C9D1D9]">
            {code}
          </pre>
        </div></details></>
      )}
    </div>
  );
}
