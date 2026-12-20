// Run from the repository root with Node 24. No package install or private token needed.
import { readFileSync, writeFileSync } from "node:fs";
import { getGithubProfile } from "./src/lib/github.ts";
import { renderWidgetSvg } from "./src/lib/svg-widgets.ts";
import { renderReadmeSkinSvg } from "./src/lib/svg-skins.ts";
import {refreshProjects} from "./src/lib/projects.ts"
import { cards } from "./src/lib/chart-cards.ts";
import { COMMUNITY } from "./src/lib/community.ts";

const { username, images } = JSON.parse(
  readFileSync("gitfaces/design.json", "utf8"),
);
if (!/^[a-z0-9-]{1,39}$/i.test(username))
  throw Error("Invalid GitHub username");
const p = await getGithubProfile(username);
const files = [];
process.chdir("gitfaces");
for (const { path, src } of images) {
  if (!/^gitfaces\/card-\d+\.svg$/.test(path))
    throw Error("Unexpected output path");
  const url = new URL(src, "https://gitfaces.invalid");
  const [, api, kind, slug, user] = url.pathname.split("/");
  if (api !== "api" || user.toLowerCase() !== username.toLowerCase() + ".svg")
    continue;
  const opts = Object.fromEntries(url.searchParams);
  let svg;
  if (kind === "skin") {
    svg = renderReadmeSkinSvg(slug, p, opts.palette, opts.accent);
    if (COMMUNITY.some((c) => c.slug === slug) && !svg.includes("MIT License"))
      throw Error("Missing artwork notice");
  } else if (kind === "widget" && Object.hasOwn(cards, slug)) {
    svg = renderWidgetSvg(slug, p, opts);
  } else throw Error("Unsupported GitFaces component");
  if (!svg.startsWith("<svg") && !svg.includes("<svg "))
    throw Error("Invalid SVG");
  files.push([path, svg]);
}
process.chdir("..");
const c = p.contributions;
const original=readFileSync("README.md","utf8")
const newline=original.includes("\r\n")?"\r\n":"\n"
const lines=refreshProjects(original,p).split(/\r?\n/)
let inTable = false,
  fence = false;
const next = lines.map((line) => {
  if (line.startsWith("```")) fence = !fence;
  if (fence)
    return line
      .replace(
        /^  B --> C\["\d+ Repositories"\]$/,
        '  B --> C["' + p.publicRepos + ' Repositories"]',
      )
      .replace(
        /^  C --> D\["\d+ Stars"\]$/,
        '  C --> D["' + p.totalStars + ' Stars"]',
      );
  if (!line.trim() || line.startsWith("### "))
    inTable = inTable && line.trim() === "";
  if (line.startsWith("### "))
    inTable = /^### (Selected|Featured) repositories$/.test(line);
  if (inTable && line.startsWith("| [")) {
    const repo = p.repos.find((r) => line.includes("](" + r.url + ")"));
    if (repo) return line.replace(/\| \d+ \|$/, "| " + repo.stars + " |");
  }
  if (line.startsWith("- **Top stack:** "))
    return (
      "- **Top stack:** " +
      p.languages
        .slice(0, 5)
        .map((l) => "`" + l.name + " (" + l.percent + "%)`")
        .join(" · ")
    );
  return line
    .replace(
      /^- \*\*Repositories:\*\* \d+ public$/,
      "- **Repositories:** " + p.publicRepos + " public",
    )
    .replace(
      /^- \*\*Stars earned:\*\* \d+$/,
      "- **Stars earned:** " + p.totalStars,
    )
    .replace(
      /^- \*\*Activity \(12 mo\):\*\* \d+ contributions$/,
      "- **Activity (12 mo):** " + c.total + " contributions",
    )
    .replace(
      /^- \*\*Best streak:\*\* \d+ days$/,
      "- **Best streak:** " + c.bestStreak + " days",
    )
    .replace(
      /^  - Best contribution streak: \d+ days$/,
      "  - Best contribution streak: " + c.bestStreak + " days",
    )
    .replace(
      /^- Stats snapshot: .+$/,
      "- Stats snapshot: **" +
        p.publicRepos +
        "** repos · **" +
        p.totalStars +
        "** stars · **" +
        c.total +
        "** contributions",
    );
});
for (const [path, svg] of files) writeFileSync(path, svg);
writeFileSync("README.md", next.join(newline));
console.log(
  "Refreshed",
  files.length,
  "cards for",
  p.login,
  "from",
  c.days.length,
  "days of public activity",
);
