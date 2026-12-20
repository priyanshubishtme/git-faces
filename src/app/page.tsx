import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCode2, PanelsTopLeft, Puzzle, ChartNoAxesCombined, WandSparkles, Import, Orbit, CircleUserRound, GalleryVerticalEnd, BookOpen, Sparkles, CalendarDays,
} from "lucide-react";
import { LandingHero } from "@/components/LandingHero";
import { Showroom } from "@/components/Showroom";

import { Faq } from "@/components/Faq";
import { README_SKINS, PORTFOLIO_SKINS } from "@/lib/skin-catalog";
export default function Home() {
  return (
    <>
      <LandingHero />
      <Showroom />
      <section className="featureIndex wrap" id="features">
        <div className="eyebrow"><span/>GitFaces tools</div>
        <h2>What do you want to build?</h2>
        <div className="featureGrid">{[
          {name:"Profile README",text:"Pick a banner and arrange your projects. Export once for daily updates.",href:"/templates",icon:FileCode2},
          {name:"Portfolio website",text:"Preview the entire site, edit your story and download a complete website.",href:"/portfolio",icon:PanelsTopLeft},
          {name:"Custom studio",text:"Arrange sections and see your README as you type.",href:"/builder",icon:Puzzle},
          {name:"Stats & animations",text:"Add a contribution snake, language chart or project card.",href:"/tools/stats",icon:ChartNoAxesCombined},
          {name:"Import README",text:"Start with a GitHub link, local file or pasted Markdown.",href:"/builder?tab=import",icon:Import},
          {name:"AI designer",text:"Describe a layout and refine it with your own OpenAI key.",href:"/builder?tab=ai",icon:WandSparkles}
        ].map(({icon:Icon,name,text,href})=><Link key={href} href={href} target={href.startsWith("/builder")?"_blank":undefined} rel="noopener"><Icon size={24}/><div><h3>{name} <ArrowUpRight size={16}/></h3><p>{text}</p></div></Link>)}</div>
        <div className="moreTools">{[
          {name:"GitHub Wrapped",href:"/tools/github-wrapped",icon:CalendarDays},
          {name:"Avatars",href:"/tools/avatars",icon:CircleUserRound},
          {name:"Quick README",href:"/tools/readme-agent",icon:Sparkles},
          {name:"Inspiration",href:"/inspiration",icon:Orbit},
          {name:"My profile",href:"/signin",icon:GalleryVerticalEnd},
          {name:"Guides",href:"/learn/readme-tutorial",icon:BookOpen}
        ].map(({name,href,icon:Icon})=><Link key={href} href={href}><Icon size={16}/>{name}</Link>)}</div>
      </section>
      <section className="wrap workspaceGuide" id="workspace">
        <div><div className="eyebrow"><span/>Your workspace</div>
        <h2>Where does my work go?</h2>
        <Link href="/signin">Manage my profile <ArrowRight size={16}/></Link></div>
        <div><h3>Private mode</h3><p>Start with a public GitHub username. Your profile choice, bookmarks and saved layouts stay in this browser. GitFaces reads public GitHub data.</p></div>
        <div><h3>Free account</h3><p>Sign up once, then sign in on another device. Choose Save draft to store edits on the server. Only you decide when to publish.</p></div>
      </section>
      <section className="wrap freePlan" id="pricing">
        <div>
          <div className="eyebrow">
            <span />
            Pricing
          </div>
          <h2>
            Free to build.
            <br />
            Free to export<span>.</span>
          </h2>
          <p>
            Only optional AI requests can cost money. Connect your own key and
            pay your provider directly.
          </p>
        </div>
        <div className="plan">
          <h3>
            $0 <small>/ forever</small>
          </h3>
          {[
            README_SKINS.length +
              " README templates and " +
              PORTFOLIO_SKINS.length +
              " portfolio designs",
            "Unlimited edits and downloads",
            "SVG artwork and self-contained ZIP files",
            "No GitHub sign-in needed to design",
          ].map((t) => (
            <p key={t}>
              <Check size={17} />
              {t}
            </p>
          ))}
          <Link className="btn-primary" href="/templates">
            Start creating <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <Faq />

    </>
  );
}
