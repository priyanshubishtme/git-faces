"use client";
import {useProfileName} from "./useProfileName"
import Link from "next/link";
import { useState } from "react";
import { profileLayouts } from "@/lib/profile-layouts";
import { references } from "@/lib/references";
import { cards, type CardId } from "@/lib/chart-cards";

import {PortfolioMiniPreview} from "./PortfolioMiniPreview"
import {getPortfolioSkin} from "@/lib/skin-catalog"
const matches=["prism-index","field-notes","kinetic-editorial","alpine-press","liquid-chrome","one-page-resume","tidal-form","collector-card","release-vault","type-foundry"]
const groups = ["Profiles", ...Object.keys(references)];
export function ReferenceLibrary({ initial,user }: { initial: string;user?:string }) {
  const saved=useProfileName()
  const username=user&&/^[a-z0-9-]{1,39}$/i.test(user)?user:saved
  function withUser(url:string){return username?url+(url.includes("?")?"&":"?")+"u="+username:url}
  const [group, set] = useState(
    groups.includes(initial) ? initial : "Profiles",
  );
  const [query, find] = useState("");
  const items = [
    ...profileLayouts.map(({ owner, layout, summary }) => ({
      group: "Profiles",skin:undefined,
      url: "https://github.com/" + owner + "/" + owner,
      title: layout.name,
      summary,
      by: "@" + owner,
      href: "/builder?layout=" + owner,
      action: "Use layout",
      image:
        "/api/skin/" +
        layout.hero +
        "/"+(username||"octocat")+".svg?palette=" +
        layout.palette +
        "&accent=" +
        layout.accent,
      blocks: layout.blocks.join(" · "),
    })),
    ...Object.entries(references).flatMap(([group, rows]) =>
      rows.map(([url, title, summary, key],index) => {
        const skin=group==="Portfolio"?getPortfolioSkin(matches[index]):undefined
        const widget = key && Object.hasOwn(cards, key);
        return {
          group,skin,
          url,
          title,
          summary,
          by: new URL(url).hostname.replace("www.", ""),
          href: skin?"/portfolio/template/"+skin.slug:widget
            ? "/tools/stats?card=" + key
            : key === "skills"
              ? "/builder"
              : group === "README kits"
                ? "/templates"
                : "/portfolio",
          action: skin?"Try "+skin.name:widget
            ? "Try " + cards[key as CardId][0]
            : key === "skills"
              ? "Open studio"
              : group === "README kits"
                ? "See templates"
                : "See portfolios",
          image: widget
            ? "/api/widget/" + key + "/"+(username||"octocat")+".svg?theme=dracula"
            : "",
          blocks: "",
        };
      }),
    ),
  ];
  const shown = items.filter((x) =>
    query.trim()
      ? [x.title, x.summary, x.by, x.url, x.blocks]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      : x.group === group,
  );
  return (
    <div className="lab">
      <div className="labTitle">
        <div>
          <span className="micro-label">
            {items.length} sources / developer design
          </span>
          <h1>
            Inspiration<span>.</span>
          </h1><p>{username?"Previews use @"+username+".":"Artwork previews use @octocat until you choose a profile."} Open a source for the original or customize a layout in GitFaces.</p>
          <p>
            Browse the originals or start with a GitFaces layout inspired by
            them.
          </p>
        </div>
        <input
          className="refSearch"
          placeholder="Search all sources…"
          type="search"
          aria-label="Search all sources"
          value={query}
          onChange={(e) => find(e.target.value)}
        />
      </div>
      <div className="refTabs">
        {groups.map((g) => (
          <button
            key={g}
            aria-pressed={!query.trim() && g === group}
            onClick={() => {
              set(g);
              find("");
            }}
          >
            {g} · {items.filter((x) => x.group === g).length}
          </button>
        ))}
      </div>
      {!shown.length && (
        <p>No matching sources. Try “3D”, “stats” or “project”.</p>
      )}
      <div className="refGrid">
        {shown.map(
          ({ group, title, summary, url, by, href, action, image, blocks,skin }) => (
            <article className="refCard" key={url}>
              {skin&&<Link className="refSite" aria-label={action} target={href.startsWith("/builder")?"_blank":undefined} rel="noopener" href={withUser(href)}><PortfolioMiniPreview username={username||undefined} skin={skin}/></Link>}
              {image && (
                <Link
                  className="refArt"
                  target={href.startsWith("/builder")?"_blank":undefined} rel="noopener" href={withUser(href)}
                  aria-label={action + " " + title}
                >
                  <img loading="lazy" src={image} alt="" />
                </Link>
              )}
              <small>
                {group} / {by}
              </small>
              <h2>{title}</h2>
              <p>{summary}</p>
              {blocks && <details className="recipe"><summary>Inside this layout · {blocks.split(" · ").length} sections</summary>
                <ol>{blocks.split(" · ").map((b,i)=><li key={b}>{i+1}. {({hero:"Banner",pin:"Pinned project",ring:"Language chart",repos:"Featured repositories",stats:"Profile statistics"} as Record<string,string>)[b]||b}</li>)}</ol>
                <p>Use layout opens Custom studio with these sections. Edit the banner, text and links or reorder the blocks.</p>
              </details>}
              <div>
                <Link target={href.startsWith("/builder")?"_blank":undefined} rel="noopener" href={withUser(href)}>{action} →</Link>
                <a href={url} target="_blank" rel="noreferrer">
                  Source ↗
                </a>
              </div>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
