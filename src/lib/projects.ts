import type { ProfileData } from "./types.ts";
import { escapeXml, truncate } from "./utils.ts";
export const layouts = ["table", "list", "cards"] as const;
export type Layout = (typeof layouts)[number];
export function layoutOf(raw?: string): Layout {
  return layouts.find((v) => v === raw) || "table";
}

export function projectSection(
  profile: ProfileData,
  layout: Layout = "table",
  names: string[] = [],
) {
  const clean = [
    ...new Set(names.filter((n) => /^[\w.-]{1,100}$/.test(n))),
  ].slice(0, 6);
  const repos = clean.length
    ? clean.flatMap((name) => profile.repos.filter((r) => r.name === name))
    : profile.repos.slice(0, 6);
  const start = `<!-- gitfaces:projects ${layout} ${clean.join(",") || "*"} -->`;
  const lines = [start, "", "### Featured repositories", ""];
  const text = (value: string) =>
    escapeXml(value.replace(/[\r\n]+/g, " "))
      .replaceAll("&apos;", "'")
      .replaceAll("|", "&#124;");
  const cell = (value: string) => text(value).replace(/([[\]_*~`\\])/g, "\\$1");
  if (!repos.length)
    lines.push(
      clean.length
        ? "Selected projects are no longer public."
        : "No public repositories yet.",
    );
  else if (layout === "list")
    for (const r of repos) {
      lines.push(
        `- [**${cell(r.name)}**](${r.url}) · ${cell(r.language || "Code")} · ★ ${r.stars}${r.description ? " — " + cell(truncate(r.description, 120)) : ""}`,
      );
    }
  else if (layout === "table") {
    lines.push(
      "| Repository | Description | Language | Stars |",
      "| :--- | :--- | :--- | ---: |",
    );
    for (const r of repos)
      lines.push(
        `| [${cell(r.name)}](${r.url}) | ${cell(truncate(r.description || "—", 110))} | ${cell(r.language || "—")} | ${r.stars} |`,
      );
  } else {
    lines.push("<table>");
    for (let i = 0; i < repos.length; i += 2) {
      lines.push("<tr>");
      for (const r of repos.slice(i, i + 2)) {
        const width=i+1===repos.length?'width="100%" colspan="2"':'width="50%"'
        lines.push(
          `<td ${width}><a href="${escapeXml(r.url)}"><strong>${text(r.name)}</strong></a><br/>${text(truncate(r.description || "View project on GitHub", 105))}<br/><br/><code>${text(r.language || "Code")}</code> · ★ ${r.stars} · ${r.forks} forks</td>`,
        );
      }

      lines.push("</tr>");
    }
    lines.push("</table>");
  }
  return [...lines, "", "<!-- /gitfaces:projects -->"].join("\n");
}

export function focusSection(p:ProfileData){
 const r=p.repos[0]
 const link=r?`[**${escapeXml(r.name).replaceAll("_","\\_")}**](${r.url})`:"No public projects yet."
 return ["<!-- gitfaces:focus -->","", "### Currently building","",link,"","<!-- /gitfaces:focus -->"].join("\n")
}

export function refreshProjects(md: string, p: ProfileData) {
  function preserveHeading(previous:string, updated:string) {
    const heading=previous.match(/^<!-- gitfaces:[^\n]+-->\r?\n\r?\n(<h3>[^<>\r\n]*<\/h3>)\r?\n/)?.[1]
    return heading ? updated.replace(/^### .+$/m,()=>heading) : updated
  }
  return md.replace(/^<!-- gitfaces:focus -->\r?\n[\s\S]*?^<!-- \/gitfaces:focus -->$/gm,old=>preserveHeading(old,focusSection(p))).replace(
    /^<!-- gitfaces:projects (table|list|cards) ([\w.,*-]+) -->\r?\n[\s\S]*?^<!-- \/gitfaces:projects -->$/gm,
    (old, layout: Layout, names: string) =>
      preserveHeading(old,projectSection(p, layout, names === "*" ? [] : names.split(","))),
  );
}

export function workflowDiagram() {
  return [
    "### How I ship changes",
    "",
    "```mermaid",
    "flowchart LR",
    '  A["Branch"] --> B["Commit"]',
    '  B --> C["Pull request"]',
    '  C --> D["Review"]',
    '  D --> E["Merge"]',
    "```",
  ].join("\n");
}
