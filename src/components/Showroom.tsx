"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { README_SKINS, PORTFOLIO_SKINS } from "@/lib/skin-catalog";
import { PortfolioMiniPreview } from "./PortfolioMiniPreview";

export function Showroom() {
  const [portfolio, setPortfolio] = useState(false);
  return (
    <section className="wrap showroom">
      <div className="showHead">
        <h2>Featured templates</h2>
        <div className="tabs">
          <button aria-pressed={!portfolio} onClick={() => setPortfolio(false)}>
            README
          </button>
          <button aria-pressed={portfolio} onClick={() => setPortfolio(true)}>
            Portfolio
          </button>
        </div>
        <Link href={portfolio ? "/portfolio" : "/templates"}>
          View all <ArrowRight size={16} />
        </Link>
      </div>
      <div className="tiles">
        {(portfolio
          ? PORTFOLIO_SKINS.slice(0, 3)
          : [README_SKINS[0], README_SKINS[14], README_SKINS[8]]
        ).map((s) => (
          <Link
            key={s.slug}
            href={
              portfolio
                ? "/portfolio/template/" + s.slug
                : "/templates?skin=" + s.slug
            }
          >
            <div className="tile">
              {portfolio ? (
                <PortfolioMiniPreview
                  skin={PORTFOLIO_SKINS.find((p) => p.slug === s.slug)!}
                />
              ) : (
                <img
                  alt={s.name}
                  src={
                    "/api/skin/" +
                    s.slug +
                    "/octocat.svg?palette=" +
                    ("previewTheme" in s ? s.previewTheme : "dark") +
                    "&accent=copper&mode=sample"
                  }
                />
              )}
            </div>
            <strong>
              {s.name}
              <ArrowUpRight size={17} />
            </strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
