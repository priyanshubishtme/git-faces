import type { AccentId, PaletteId, ProfileData } from "./types.ts";
import {escapeXml} from "./utils.ts";
import { getReadmeSkin } from "./skin-catalog.ts";

export function buildReadmeMarkdown(params: {
  profile: ProfileData;
  slug: string;
  palette: PaletteId;
  accent: AccentId;
  baseUrl?: string;
  includeDiagram?: boolean;
  layout?:"table"|"list"|"cards";
  extraSections?: string[];
}): string {
  const {
    profile,
    slug,
    palette,
    accent,
    baseUrl = "https://git-faces.vercel.app",
    includeDiagram = false,
    extraSections = [],
  } = params;

  const skin = getReadmeSkin(slug);
  const svgUrl = `${baseUrl.replace(/\/$/, "")}/api/skin/${slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}${profile.source==="sample"?"&mode=sample":""}`;

  const topRepos = profile.repos.slice(0, 5);
  const repoRows = topRepos
    .map(
      (r) =>
        `| [${r.name}](${r.url}) | ${r.description || "A project in progress."} | ${r.language || "—"} | ${r.stars} |`,
    )
    .join("\n");

  const langsList = profile.languages
    .slice(0, 5)
    .map((l) => `\`${l.name} (${l.percent}%)\``)
    .join(" · ");

  const lines: string[] = [
    `<p align="center">`,
    `  <img src="${svgUrl}" alt="${escapeXml(profile.name)} GitHub profile card" width="100%" />`,
    `</p>`,
    ``,
    `### About`,
    profile.bio || `Hi, I'm **${profile.name}**. I build software and ship in the open.`,
    ``,
    `- **Repositories:** ${profile.publicRepos} public`,
    `- **Stars earned:** ${profile.totalStars}`,
    `- **Activity (12 mo):** ${profile.contributions.total} contributions`,
    `- **Best streak:** ${profile.contributions.bestStreak} days`,
  ];

  if (profile.location) lines.push(`- **Location:** ${profile.location}`);
  if (langsList) lines.push(`- **Top stack:** ${langsList}`);

  if (extraSections.includes("currently-building")) {
    const active = profile.repos[0];
    lines.push(``, `### Currently building`, active ? `- Working on **[${active.name}](${active.url})** — ${active.description || "active development."}` : `- Exploring new ideas and open-source tools.`);
  }

  if (params.layout==="cards"&&topRepos.length) {
    lines.push("","### Selected repositories","",`<img src="${baseUrl}/api/widget/spotlight/${profile.login}.svg?palette=${palette}&accent=${accent}${profile.source==="sample"?"&mode=sample":""}" alt="Project cards" />`,"",topRepos.slice(0,3).map(r=>`[${r.name}](${r.url})`).join(" · "))
  }else if(params.layout==="list"&&topRepos.length){
    lines.push("","### Selected repositories","",...topRepos.map(r=>`- [${r.name}](${r.url}) — ${r.description||r.language||"Code"}`))
  }else if (topRepos.length > 0) {
    lines.push(
      ``,
      `### Selected repositories`,
      ``,
      `| Repository | Description | Language | Stars |`,
      `| :--- | :--- | :--- | ---: |`,
      repoRows,
    );
  }

  if (includeDiagram) {
    lines.push(
      ``,
      `### Workflow`,
      ``,
      "```mermaid",
      "flowchart LR",
      `  A["@${profile.login}"] --> B["Code & Commits"]`,
      `  B --> C["${profile.publicRepos} Repositories"]`,
      `  C --> D["${profile.totalStars} Stars"]`,
      "```",
    );
  }

  const credit = skin?.author ? ` · Skin "${skin.name}" by @${skin.author.handle}` : "";
  lines.push(
    ``,
    `---`,
    `_Generated with [GitFaces](${baseUrl})${credit}_`,
  );

  return lines.join("\n");
}
