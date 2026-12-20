import { projectSection, workflowDiagram } from "./projects.ts";
import type { AccentId, PaletteId, ProfileData } from "./types.ts";
import { escapeXml } from "./utils.ts";
import { getReadmeSkin } from "./skin-catalog.ts";

export function buildReadmeMarkdown(params: {
  profile: ProfileData;
  slug: string;
  palette: PaletteId;
  accent: AccentId;
  baseUrl?: string;
  about?: boolean;
  stats?: boolean;
  showProjects?: boolean;
  selected?: string[];
  includeDiagram?: boolean;
  layout?: "table" | "list" | "cards";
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
  const svgUrl = `${baseUrl.replace(/\/$/, "")}/api/skin/${slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}`;

  const langsList = profile.languages
    .slice(0, 5)
    .map((l) => `\`${l.name} (${l.percent}%)\``)
    .join(" · ");

  const lines: string[] = [
    `<p align="center">`,
    `  <img src="${svgUrl}" alt="${escapeXml(profile.name)} GitHub profile card" width="100%" />`,
    `</p>`,
    ``,
  ];
  if (params.about !== false) {
    lines.push(
      "### About",
      "",
      profile.bio || "Hi, I’m **" + escapeXml(profile.name) + "**.",
    );
    if (profile.location)
      lines.push("", "- **Location:** " + escapeXml(profile.location));
  }
  if (params.stats !== false) {
    lines.push(
      "",
      "### GitHub activity",
      "",
      `- **Repositories:** ${profile.publicRepos} public`,
      `- **Stars earned:** ${profile.totalStars}`,
      `- **Activity (12 mo):** ${profile.contributions.total} contributions`,
      `- **Best streak:** ${profile.contributions.bestStreak} days`,
    );
    if (langsList) lines.push("- **Top stack:** " + langsList);
  }
  if (extraSections.includes("currently-building")) {
    const active = profile.repos[0];
    lines.push(
      ``,
      `### Currently building`,
      active
        ? `- Working on **[${active.name}](${active.url})** — ${active.description || "active development."}`
        : `- Exploring new ideas and open-source tools.`,
    );
  }

  if (params.showProjects !== false)
    lines.push("", projectSection(profile, params.layout, params.selected));
  if (includeDiagram) lines.push("", workflowDiagram());

  const credit = skin?.author
    ? ` · Skin "${skin.name}" by @${skin.author.handle}`
    : "";
  lines.push(``, `---`, `_Generated with [GitFaces](${baseUrl})${credit}_`);

  return lines.join("\n");
}
