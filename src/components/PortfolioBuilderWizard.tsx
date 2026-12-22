"use client";
import {useEditHistory} from "./EditHistory"

import {DraftButton} from "./Account"
import {portfolio} from "@/lib/draft"
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  Download,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { buildStaticPortfolioHtml,rewriteCopyByToneAndGoal } from "@/lib/portfolio-generator";
import {FullSite,SiteFrame} from "./PortfolioView"
import {StudioMode,PortfolioPicker} from "./VisualPicker"
import {LiveProfile,syncProfile} from "@/components/LiveProfile";
import { getPortfolioSkin, PORTFOLIO_SKINS } from "@/lib/skin-catalog";
import type { Goal, ProfileData, Tone } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Profile" },
  { id: 2, label: "Customize" },
  { id: 3, label: "Draft" },
  { id: 4, label: "Publish" },
] as const;

const GOALS: Array<{ id: Goal; label: string; hint: string }> = [
  { id: "get-hired", label: "Get hired", hint: "Clear impact and engineering depth" },
  { id: "win-clients", label: "Win clients", hint: "Leans toward services and outcomes" },
  { id: "open-source", label: "Show open source", hint: "Highlights repos, stars, and shipping" },
];

const TONES: Array<{ id: Tone; label: string }> = [
  { id: "premium", label: "Premium" },
  { id: "technical", label: "Technical" },
  { id: "minimal", label: "Minimal" },
  { id: "playful", label: "Playful" },
  { id: "founder", label: "Founder" },
];

type Props={
  initialUsername?: string;
  initialTemplate?: string;
  customize?:boolean;
}
export function PortfolioBuilderWizard(props:Props){
return <LiveProfile username={props.initialUsername}>{data=><Workbench key={data.login} {...props} data={data}/>}</LiveProfile>
}
function Workbench({data,customize,
  initialUsername = "",
  initialTemplate = "kinetic-editorial",
}: Props & {data:ProfileData}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(customize?2:1);
  const [usernameInput, setUsernameInput] = useState(initialUsername||data.login);
  const [profile, setProfile] = useState<ProfileData>(data);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const [templateSlug, setTemplateSlug] = useState(() =>
    getPortfolioSkin(initialTemplate) ? initialTemplate : "kinetic-editorial",
  );
  const [font,setFont]=useState<"original"|"serif"|"mono"|"sans">("original")
  const [accentColor,tint]=useState<string>()
  const [motion,animate]=useState(true)
  const [projectLayout,arrange]=useState<"original"|"grid"|"rows"|"spotlight">("original")
  const [descriptions,describe]=useState<Record<string,string>>({})
  const [displayName,setDisplayName]=useState("")
  const [buttonText,setButtonText]=useState("")
  const [projectTitle,setProjectTitle]=useState("")
  const [centered,setCentered]=useState(false)
  const [hideArt,setHideArt]=useState(false)
  const [contact,email]=useState("")
  const [projectFilter,filterProjects]=useState("")
  const [visibleCount,showCount]=useState(5)
  const [projects,selectProjects]=useState<string[]>([])
  const [goal, setGoal] = useState<Goal>(()=>{try{const g=localStorage.getItem("gf_goal");if(g==="open-source"||g==="win-clients")return g}catch{}return "get-hired"});
  const [tone, setTone] = useState<Tone>("premium");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "phone">("desktop");
  const [customHeadline, setCustomHeadline] = useState("");
  const [customIntro, setCustomIntro] = useState("");
  const [availability, setAvailability] = useState(data.location||"Developer Portfolio");
  const [showStats, setShowStats] = useState(true);
  const [showLanguages, setShowLanguages] = useState(true);
  const [showRepos, setShowRepos] = useState(true);

  const [failure,setFailure]=useState("")
  const [exporting, setExporting] = useState(false);
  const activeSkin = getPortfolioSkin(templateSlug) ?? PORTFOLIO_SKINS[0];
  const copy = useMemo(
    () => rewriteCopyByToneAndGoal(profile, tone, goal),
    [profile, tone, goal],
  );

  async function loadGithub(raw: string) {
    const clean = sanitizeUsername(raw);
    if (!clean) return;
    setFailure("");setLoadingProfile(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      if (!res.ok) throw Error()
      const next=await res.json();setProfile(next);selectProjects([]);describe({});email("");filterProjects("");showCount(5);setDisplayName("");setButtonText("");setProjectTitle("");setCentered(false);setHideArt(false);setCustomHeadline("");setCustomIntro("");syncProfile(next.login);setAvailability(next.location||"Developer Portfolio")
    } catch {
      setFailure("Could not load that GitHub profile. Check the name and try again.")
    } finally {
      setLoadingProfile(false);
    }
  }



  async function handleDownloadZip() {
    setFailure("");setExporting(true);
    try {
      const res = await fetch("/api/portfolio/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: profile.login,
          slug: templateSlug,
          
          customHeadline,customIntro,availability,showRepos,showLanguages,showStats,font,accentColor,motion,projectLayout,descriptions,contact,displayName,buttonText,projectTitle,centered,hideArt,projects,
          tone,
          goal,
        }),
      });
      if (!res.ok) throw Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${profile.login}-portfolio.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {setFailure("Export failed. Try loading your profile again.")} finally {
      setExporting(false);
    }
  }

  const widthClass =
    viewport === "phone"
      ? "max-w-[360px]"
      : viewport === "tablet"
      ? "max-w-[680px]"
      : "max-w-full";

  const snapshot={templateSlug,font,accentColor,motion,projectLayout,descriptions,contact,displayName,buttonText,projectTitle,centered,hideArt,projects,goal,tone,customHeadline,customIntro,availability,showStats,showRepos,showLanguages}
  function restoreDraft(content:Record<string,unknown>){
          const d=portfolio.parse(content)
          setDisplayName(d.displayName||"");setButtonText(d.buttonText||"");setProjectTitle(d.projectTitle||"");setCentered(!!d.centered);setHideArt(!!d.hideArt);setTemplateSlug(d.templateSlug);setFont(d.font);tint(d.accentColor);animate(d.motion);selectProjects(d.projects);arrange(d.projectLayout||"original");describe(d.descriptions||{});email(d.contact||"");setGoal(d.goal);setTone(d.tone);setCustomHeadline(d.customHeadline);setCustomIntro(d.customIntro);setAvailability(d.availability);setShowStats(d.showStats);setShowRepos(d.showRepos);setShowLanguages(d.showLanguages);setStep(2)
  }
  const historyControls=useEditHistory(profile.login,snapshot,restoreDraft)
  const matchingRepos=profile.repos.filter(r=>r.name.toLowerCase().includes(projectFilter.trim().toLowerCase()))
  const html=buildStaticPortfolioHtml({profile,slug:templateSlug,goal,tone,customHeadline,customIntro,availability,showLanguages,showRepos,showStats,font,accentColor,motion,projectLayout,descriptions,contact,displayName,buttonText,projectTitle,centered,hideArt,projects})
  return (
    <div className="portfolioDesk mx-auto max-w-[1440px] px-5 sm:px-8 pt-8 pb-10">
      {failure&&<p role="alert">{failure}</p>}
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--hairline)]">
        <div>
          <StudioMode portfolio login={profile.login}/>
          <h1 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.02em] mt-1">
            {activeSkin.name} <span className="text-base text-ink-mute tracking-normal inline-block">@{profile.login}</span>
          </h1>
        </div>
        <DraftButton kind="portfolio" login={profile.login} content={snapshot} restore={restoreDraft}/>
        <ol className="steps flex items-center gap-2 overflow-x-auto">
          {STEPS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-current={step===s.id?"step":undefined} data-done={step>s.id}
                onClick={() => setStep(s.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] border text-[12px] font-mono uppercase tracking-[0.05em] cursor-pointer whitespace-nowrap ${
                  step === s.id
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : step > s.id
                    ? "border-[var(--git-add)] text-[#216B39]"
                    : "border-[var(--hairline)] text-[var(--ink-mute)]"
                }`}
              >
                <span className="hidden sm:inline">0{s.id}</span>
                <span>{s.label}</span>
                {step > s.id && <Check className="hidden sm:block w-3 h-3" />}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Main split */}
      <div className="grid lg:grid-cols-[360px_1fr] gap-6 pt-6 items-start">
        {/* Left control column */}
        <aside className="hairline-card p-5 grid gap-5">
          {step === 1 && (
            <>
              <div className="grid gap-2">
                <label htmlFor="wiz-user" className="micro-label text-[var(--ink-mute)]">
                  GitHub username
                </label>
                <div className="flex border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85">
                  <input
                    id="wiz-user"
                    onKeyDown={e=>{if(e.key==="Enter")loadGithub(usernameInput)}}
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="GitHub username"
                    className="flex-1 min-w-0 px-3 py-2 font-mono text-[13px] bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => loadGithub(usernameInput)}
                    className="bg-[var(--ink)] text-white px-3.5 text-[12px] font-mono cursor-pointer"
                  >
                    {loadingProfile ? "…" : "Load"}
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <span className="micro-label text-[var(--ink-mute)]">
                  What is this portfolio for?
                </span>
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`p-3 rounded-[3px] border text-left transition-colors cursor-pointer ${
                      goal === g.id
                        ? "border-[var(--ink)] bg-black/5"
                        : "border-[var(--hairline)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <span className="text-[14px] font-medium block">{g.label}</span>
                    <span className="text-[12px] text-[var(--ink-mute)]">{g.hint}</span>
                  </button>
                ))}
              </div>

              <button type="button" onClick={() => setStep(2)} className="btn-primary w-full">
                Continue to customize →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-2">
                <PortfolioPicker slug={templateSlug} login={profile.login} choose={slug=>{setTemplateSlug(slug);tint(undefined)}}/>
              </div>

              <div className="grid gap-2">
                {historyControls}
                <div className="quickLooks" aria-label="Project layout">{(["grid","rows","spotlight"] as const).map((v,i)=><button type="button" key={v} aria-pressed={projectLayout===v} onClick={()=>{arrange(v);setShowRepos(true)}}><span data-mode={v}><i/><i/><i/><i/></span>{["Cards","List","Spotlight"][i]}</button>)}</div>
                <details className="styleKit"><summary>Appearance & projects</summary>
                <label>Display name<input maxLength={90} value={displayName} placeholder={profile.login} onChange={e=>setDisplayName(e.target.value)}/></label>
                <label>GitHub button text<input maxLength={60} value={buttonText} placeholder={copy.ctaLabel} onChange={e=>setButtonText(e.target.value)}/></label>
                <label>Projects heading<input maxLength={80} value={projectTitle} placeholder="Selected work" onChange={e=>setProjectTitle(e.target.value)}/></label>
                <label>Center introduction<input type="checkbox" checked={centered} onChange={e=>setCentered(e.target.checked)}/></label>
                <label>Show artwork<input type="checkbox" checked={!hideArt} onChange={e=>setHideArt(!e.target.checked)}/></label>
                <label>Headline style<select value={font} onChange={e=>setFont(e.target.value as typeof font)}>{["original","serif","mono","sans"].map(v=><option key={v}>{v}</option>)}</select></label>
                <label>Accent color<input type="color" value={accentColor||activeSkin.accentHex} onChange={e=>tint(e.target.value)}/></label>
                <label>Project layout<select value={projectLayout} onChange={e=>arrange(e.target.value as typeof projectLayout)}>
                <option value="original">Template default</option><option value="grid">Cards</option><option value="rows">Rows</option><option value="spotlight">Spotlight first project</option></select></label>
                <label>Public email<input type="email" maxLength={160} placeholder="Optional" value={contact} onChange={e=>email(e.target.value)}/></label>
                {contact&&!/^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$/i.test(contact.trim())&&<p role="alert">Enter a valid address to show the email link.</p>}
                <details className="projectCopy"><summary>Edit project descriptions</summary>
                {(projects.length?projects.map(n=>profile.repos.find(r=>r.name===n)):profile.repos.slice(0,12)).map(r=>r&&<label key={r.name}>{r.name}<textarea rows={3} maxLength={320} placeholder={r.description||"Describe your project"} value={Object.hasOwn(descriptions,r.name)?descriptions[r.name]:""} onChange={e=>describe({...descriptions,[r.name]:e.target.value})}/></label>)}</details>
                <label>Motion<input type="checkbox" checked={motion} onChange={e=>animate(e.target.checked)}/></label>
                <button type="button" onClick={()=>{setFont("original");animate(true);tint(undefined);selectProjects([]);arrange("original");describe({});email("");filterProjects("");showCount(5);setDisplayName("");setButtonText("");setProjectTitle("");setCentered(false);setHideArt(false)}}>Reset appearance & projects</button>
                <p>Choose up to 12 projects in order. Leave empty for your top 12.</p>
                <input type="search" placeholder="Find a repository" aria-label="Find a repository" value={projectFilter} onChange={e=>{filterProjects(e.target.value);showCount(5)}}/>
                <div>{matchingRepos.slice(0,visibleCount).map(r=><label key={r.name}>{r.name}<input type="checkbox" checked={projects.includes(r.name)} disabled={projects.length===12&&!projects.includes(r.name)} onChange={e=>{setShowRepos(true);selectProjects(e.target.checked?[...projects,r.name]:projects.filter(n=>n!==r.name))}}/></label>)}</div>
                {!matchingRepos.length&&<p>No matching repositories</p>}
                {matchingRepos.length>5&&<button type="button" onClick={()=>showCount(visibleCount>=matchingRepos.length?5:visibleCount+5)}>{visibleCount>=matchingRepos.length?"Show fewer":"Show more repositories"}</button>}
                </details>
                <span className="micro-label text-[var(--ink-mute)]">Writing tone</span>
                <div className="flex flex-wrap gap-1.5">
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`px-3 py-1.5 rounded-[2px] border text-[12px] font-mono cursor-pointer ${
                        tone === t.id
                          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                          : "border-[var(--hairline)] text-[var(--ink-soft)] hover:border-[var(--ink)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="text-[12px] text-[var(--ink-mute)]">
                  Copy updates immediately for review. Keep your original wording anytime.
                </p>
              </div>

              <div className="grid gap-2.5 pt-2 border-t border-[var(--hairline)]">
                <span className="micro-label text-[var(--ink-mute)]">Custom overrides</span>
                <input
                  value={customHeadline}
                  onChange={(e) => setCustomHeadline(e.target.value)}
                  placeholder="Custom headline (optional)"
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px]"
                />
                <textarea
                  value={customIntro}
                  onChange={(e) => setCustomIntro(e.target.value)}
                  placeholder="Custom bio / intro (optional)"
                  rows={2}
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px] resize-none"
                />
                <input
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="Status badge (e.g. Available for freelance)"
                  className="bg-white/85 border border-[var(--hairline)] rounded-[3px] px-3 py-1.5 text-[13px]"
                />
                <div className="grid gap-1 text-[12px] pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showStats} onChange={(e) => setShowStats(e.target.checked)} />
                    Show stats strip
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showLanguages} onChange={(e) => setShowLanguages(e.target.checked)} />
                    Show top languages
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showRepos} onChange={(e) => setShowRepos(e.target.checked)} />
                    Show featured repositories
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(3);

                  }}
                  className="btn-primary flex-1"
                >
                  Review draft →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid gap-2">
                <span className="micro-label text-[var(--accent)]">Review your draft</span>
                <p className="text-[14px] text-[var(--ink-soft)]">
                  {customHeadline||copy.headline}
                </p>
                <p>{customIntro||copy.intro}</p>
                <p className="text-sm text-ink-mute">{[showStats&&"Stats",showLanguages&&"Languages",showRepos&&"Projects"].filter(Boolean).join(" · ")||"Introduction only"}</p>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1">
                  Back
                </button>
                <button
                  type="button"

                  onClick={() => setStep(4)}
                  className="btn-primary flex-1 disabled:opacity-45"
                >
                  Publish options →
                </button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="grid gap-3">
                <span className="micro-label text-[var(--git-add)]">Ready to ship</span>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={exporting||loadingProfile}
                  className="btn-secondary w-full"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? "Building ZIP…" : "Download ZIP (offline static site)"}
                </button>
                <Link href={`/p/${encodeURIComponent(profile.login)}?template=${templateSlug}&tone=${tone}&goal=${goal}`} target="_blank" className="btn-green">
                  <Globe size={16}/> Open live profile ↗
                </Link>
                <p className="text-sm text-ink-mute">The live link uses public profile data and your template, goal and tone. Download the ZIP to keep your custom text and section choices.</p>
              </div>

              <button type="button" onClick={() => setStep(2)} className="btn-secondary w-full">
                Adjust template or tone
              </button>
            </>
          )}
        </aside>

        {/* Right live preview */}
        <section className="grid gap-3 siteStage">
          <div className="flex items-center justify-between">
            <span className="micro-label text-[var(--ink-mute)]">
              Live preview · {activeSkin.name}
            </span>
            <FullSite html={html}/><div className="inline-flex border border-[var(--hairline)] rounded-[3px] overflow-hidden bg-[#FBF6EC]">
              {[
                { id: "desktop" as const, icon: Monitor, label: "Desktop" },
                { id: "tablet" as const, icon: Tablet, label: "Tablet" },
                { id: "phone" as const, icon: Smartphone, label: "Phone" },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewport(v.id)}
                  aria-label={`${v.label} preview`}
                  className={`p-1.5 cursor-pointer ${
                    viewport === v.id ? "bg-[var(--ink)] text-white" : "text-[var(--ink-mute)] hover:text-[var(--ink)]"
                  }`}
                >
                  <v.icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center bg-black/5 border border-[var(--hairline)] rounded-[4px] p-4 sm:p-6">
            <SiteFrame
             title="Portfolio preview"
             className={`w-full ${widthClass} h-[680px] border border-hairline rounded-xl`}
             key={templateSlug} html={html}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
