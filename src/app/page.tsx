import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCode2,
  PanelsTopLeft,
  Puzzle,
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
      <section className="workBand">
        <div className="wrap">
          <div className="eyebrow">
            <span />
            Custom studio
          </div>
          <h2>Make your README yours.</h2>
          <div className="process">
            {[
              {
                icon: FileCode2,
                name: "Bring your own README",
                text: "Start from your GitHub profile, a public repository or a Markdown file.",
                href: "/builder?tab=import",
              },
              {
                icon: Puzzle,
                name: "Pick your blocks",
                text: "Arrange a contribution snake, languages, featured projects and personal links.",
                href: "/builder",
              },
              {
                icon: PanelsTopLeft,
                name: "Keep the files",
                text: "Export your README and artwork together. Your repository can display them on its own.",
                href: "/learn/readme-tutorial",
              },
            ].map(({ icon: Icon, name, text, href }) => (
              <Link key={name} href={href}>
                <Icon size={27} />
                <h3>
                  {name} <ArrowUpRight size={17} />
                </h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
          <div className="flex gap-6 py-5 flex-wrap"><Link href="/tools/stats">Design a stats card ↗</Link><Link href="/inspiration">Explore developer profiles ↗</Link></div>
          <div className="snakeStage">
            <img
              loading="lazy"
              src="/api/widget/snake/octocat.svg?palette=dark&accent=green&mode=sample"
              alt="A snake moves through a sample contribution graph"
            />
          </div>
        </div>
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
            "No GitHub write access required",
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
