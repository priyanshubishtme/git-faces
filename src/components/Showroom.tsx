"use client";
import {useProfileName} from "./useProfileName"
import {recipe} from "@/lib/collections"
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { README_SKINS, PORTFOLIO_SKINS } from "@/lib/skin-catalog";
import { PortfolioMiniPreview } from "./PortfolioMiniPreview";

const picks = [
  "afterglow",
  "paper-field",
  "pixel-studio",
  "mission-patch",
  "star-atlas",
  "risograph-poster",
  "neon-pulse-banner",
  "boarding-pass",
  "night-city",
];
const featured = picks.map((slug) =>
  README_SKINS.find((s) => s.slug === slug)!,
);
export function Showroom() {
  const username=useProfileName()||"octocat"
  const [portfolio, setPortfolio] = useState(false);
  const [start, setStart] = useState(0);
  const items = portfolio ? PORTFOLIO_SKINS : featured;
  const move = (delta: number) =>
    setStart((start + delta + items.length) % items.length);
  return (
    <section className="wrap showroom" id="featured">
      <div className="showHead">
        <h2>Featured templates</h2>
        <div className="tabs">
          {["README", "Portfolio"].map((name, i) => (
            <button
              key={name}
              aria-pressed={portfolio === !!i}
              onClick={() => {
                setPortfolio(!!i);
                setStart(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="slide">
          <button aria-label="Previous templates" onClick={() => move(-3)}>
            <ChevronLeft size={17} />
          </button>
          <button aria-label="Next templates" onClick={() => move(3)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="tiles" aria-live="polite">
        {[0, 1, 2].map((i) => {
          const item = items[(start + i) % items.length];
          return (
            <Link
              key={item.slug}
              href={
                item.kind === "portfolio"
                  ? "/portfolio/template/" + item.slug
                  : "/templates?skin=" + item.slug
              }
            >
              <div className={"tile " + (portfolio ? "miniSite" : "")}>
                {item.kind === "portfolio" ? (
                  <PortfolioMiniPreview skin={item} username={username} />
                ) : (
                  <img
                    alt={item.name}
                    src={
                      "/api/skin/" +
                      item.slug +
                      "/"+username+".svg?palette=" +
                      item.previewTheme +
                      "&accent="+recipe(item.slug).accent
                    }
                  />
                )}
              </div>
              <div className="tileInfo">
                <strong>{item.name}</strong>
                <p>
                  {item.kind === "portfolio"
                    ? item.style
                    : item.animated
                      ? "Animated"
                      : "Static"}
                </p>
                <ArrowUpRight size={18} />
              </div>
            </Link>
          );
        })}
      </div>
      <Link
        className="btn-secondary browseAll"
        href={portfolio ? "/portfolio" : "/templates"}
      >
        Explore all {portfolio ? PORTFOLIO_SKINS.length : README_SKINS.length}{" "}
        {portfolio ? "portfolios" : "templates"} <ArrowRight size={16} />
      </Link>
    </section>
  );
}
