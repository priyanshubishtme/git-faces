import {svgOrigin} from "./portable.ts";
import { focusSection,projectSection, workflowDiagram } from "./projects.ts";
import type { AccentId, PaletteId, ProfileData } from "./types.ts";
import { escapeXml } from "./utils.ts";
import {recipe} from "./collections.ts"
import { getReadmeSkin } from "./skin-catalog.ts";

export function buildReadmeMarkdown(params: {
  profile: ProfileData;
  slug: string;
  palette: PaletteId;
  accent: AccentId;
  baseUrl?: string;
  sections?:string[];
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
    baseUrl = svgOrigin,
    includeDiagram = false,
    extraSections = [],
  } = params;

  const skin = getReadmeSkin(slug);
  const svgUrl = `${baseUrl.replace(/\/$/, "")}/api/skin/${slug}/${encodeURIComponent(profile.login)}.svg?palette=${palette}&accent=${accent}`;

  const langsList = profile.languages
    .slice(0, 5)
    .map((l) => `\`${l.name} (${l.percent}%)\``)
    .join(" · ");

  if(params.sections){
    const output:string[]=[]
    for(const section of params.sections){
      if(section==="hero"||section==="insight"||["rover","moth","skyline","delta","dispatch","compare","calendar","current","cadence","reach","languages","snake","heatmap","stats","ring","rhythm","overview","pin","pulse","streak","trophies","spotlight"].includes(section)){
       const path=section==="hero"?"skin/"+slug:section==="insight"?"skin/insight-"+recipe(slug).type:"widget/"+section
       const url=baseUrl+"/api/"+path+"/"+encodeURIComponent(profile.login)+".svg?palette="+palette+"&accent="+accent
       output.push('<p align="center">\n  <img width="100%" src="'+url+'" alt="'+escapeXml(profile.login+" "+(section==="hero"?"profile":section==="insight"?"GitHub activity":section))+'" />\n</p>')
      }else if(section==="about")output.push(["### About",escapeXml(profile.bio||profile.name),profile.location?"Location · "+escapeXml(profile.location):""].filter(Boolean).join("\n\n"))
      else if(section==="skills"&&profile.languages.length)output.push("### Skills\n\n"+profile.languages.slice(0,8).map(l=>escapeXml(l.name)).join(" · "))
      else if(section==="social")output.push("### Contact\n\n[Find me on GitHub](https://github.com/"+encodeURIComponent(profile.login)+")")
      else if(section==="repos")output.push(projectSection(profile,params.layout,params.selected))
      else if(section==="focus")output.push(focusSection(profile))
      else if(section==="diagram")output.push(workflowDiagram())
    }
    return output.join("\n\n")
  }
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
    lines.push("",focusSection(profile));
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
