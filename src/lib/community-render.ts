import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COMMUNITY } from "./community.ts";
import { escapeXml, formatCompact } from "./utils.ts";
import type { ProfileData } from "./types.ts";

declare const GITFACES_ART:Record<string,string> | undefined;
const sources = new Map<string, string>();
function source(slug: string) {
  const design = COMMUNITY.find((item) => item.slug === slug);
  if (!design) return;
  if (!sources.has(slug)) {
    const root = join(process.cwd(), "src", "artwork");
    const art = typeof GITFACES_ART!=="undefined"?GITFACES_ART[design.slug+".svg"].trim():readFileSync(join(root, design.slug + ".svg"), "utf8").trim();
    const license = typeof GITFACES_ART!=="undefined"?GITFACES_ART.LICENSE:readFileSync(join(root, "LICENSE"), "utf8");
    sources.set(
      slug,
      art.replace(
        /<svg[^>]*>/,
        (tag) => tag + "<metadata>" + escapeXml(license) + "</metadata>",
      ),
    );
  }
  return sources.get(slug);
}

export function renderCommunity(slug: string, p: ProfileData) {
  const art = source(slug);
  if (!art) return;
  const { login, name, contributions: c } = p;
  const year = (p.createdAt || p.fetchedAt).slice(0, 4);
  const location = p.location || "GitHub";
  const website = "github.com/" + login;
  const stack = p.languages.map((l) => l.name);
  const role = stack[0] ? stack[0] + " developer" : "Software developer";
  const tagline = stack.slice(0, 3).join(" · ") || role;
  const repo = p.repos[0]?.name || login;
  const stats: [string, number][] = [
    ["Repositories", p.publicRepos],
    ["Stars", p.totalStars],
    ["Followers", p.followers],
    ["Active days", c.activeDays],
    ["Best streak", c.bestStreak],
  ];
  const values: Record<string, string | number> = {
    name,
    passenger: name,
    commander: name,
    name_tape: name,
    name_first: name.split(" ")[0],
    name_last: name.split(" ").slice(1).join(" ") || login,
    name_short: login.slice(0, 4),
    monogram: name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    handle: login,
    prompt_host: "github",
    callsign: login,
    serial: login,
    github: login,
    signature: name,
    role,
    tagline,
    location,
    city: location,
    coordinates: location,
    place: location,
    locations: location,
    location_stamp: location,
    year,
    since: year,
    since_year: year,
    est_year: year,
    established_year: year,
    epoch: year,
    drawn_date: year,
    drawn_by: login,
    website,
    twitter: login,
    linkedin: "GitHub",
    email: "Public profile",
    availability: "Public profile",
    status_pill: "Online",
    uptime: "Since " + year,
    epigraph: p.bio || tagline,
    currently: repo,
    writing: stack[0] || "Code",
    open_to: "Open source",
    venue: website,
    small_print: tagline,
    edition_note: website,
    focus: role,
    glyph_row: "Aa Bb Cc 0123456789",
    sleeve_credit: website,
    disciplines: tagline,
    discipline: stack[0] || "Code",
    origin_code: "GIT",
    destination_code: "PRD",
    origin_caption: location,
    destination_caption: "Production",
    field_status: "Public",
    field_flight: "GH" + p.publicRepos,
    field_seat: "1A",
    field_gate: "01",
    field_boards: year,
    motto: tagline,
    mission: "Mission: " + repo,
    station: login,
    statement: tagline,
    sequence: p.publicRepos,
    remark_one: website,
    remark_two: location,
    body_line_one: repo,
    body_line_two: website,
    denomination: p.publicRepos,
    denomination_unit: "Repositories",
    readout_one: p.publicRepos + " repos",
    readout_two: p.totalStars + " stars",
    readout_three: c.bestStreak + "d streak",
    model: login,
    high_name: repo,
    low_name: stack[0] || "Code",
    chart_note: website,
    plate: year,
    constellation: login,
    constellation_gloss: role,
    accession: login,
    binomial: role,
    family: stack[0] || "Software",
    collector: name,
    habitat: "GitHub",
    summit: login,
    summit_elevation: p.publicRepos + " repos",
    sheet: login,
    contour_note: website,
    revision: "01",
    note: tagline,
    level: p.publicRepos,
    hp: p.totalStars,
    ring_outer: "Languages",
    ring_middle: "Projects",
    ring_inner: "Activity",
    orbit_inner_one: p.totalStars + " stars",
    orbit_inner_two: p.publicRepos + " repos",
    line_one: "Projects",
    line_two: "Languages",
    line_three: "Code",
    interchange: login,
  };
  ["one", "two", "three", "four", "five"].forEach((word, i) => {
    const project = p.repos[i];
    const title = project?.name || "—";
    const lang = stack[i] || "—";
    const [key, value] = stats[i];
    for (const prefix of ["tag", "tags", "skill", "outlook", "side"])
      values[prefix + "_" + word] = lang;
    for (const prefix of ["case", "track", "star", "career", "side", "oss"])
      values[prefix + "_" + word + "_name"] = prefix === "oss" ? lang : title;
    for (const prefix of ["stat", "cell"]) {
      values[prefix + "_" + word + "_value"] = formatCompact(value);
      values[prefix + "_" + word + "_label"] = key;
      values[prefix + "_" + word + "_note"] = "GitHub";
    }
    values["ability_" + word + "_label"] = lang;
    values["ability_" + word + "_score"] = p.languages[i]?.percent || 0;
    values["ability_" + word + "_detail"] = title;
    values["row_" + word + "_time"] =
      project?.updatedAt?.slice(11, 16) || "--:--";
    values["row_" + word + "_dest"] = title;
    values["row_" + word + "_plat"] = "0" + (i + 1);
    values["row_" + word + "_remark"] = project?.language || "—";
    values["career_" + word + "_year"] = project?.updatedAt?.slice(0, 4) || "—";
    values["star_" + word + "_mag"] = project?.stars || 0;
    values["track_" + word + "_time"] = project ? project.stars + " ★" : "—";
    values["index_" + word + "_title"] = title;
    values["index_" + word + "_note"] = project?.language || "—";
    values["orbit_outer_" + word] = lang;
    values["orbit_middle_" + word] = title;
    values["bio_line_" + word] = key + " · " + value;
    values["callout_" + word] = key + " · " + value;
    for (const prefix of ["act", "currently", "waypoint"])
      values[prefix + "_" + word] = title;
    for (const prefix of ["statement", "slab"])
      values[prefix + "_line_" + word] = [role, location, website][i] || "";
  });
  // Only fill designated text nodes. Never insert profile data in styles or attributes.
  return art
    .replace(
      /(<(?:text|tspan)\b[^>]*data-slot="([^"]+)"[^>]*>)[^<]*/g,
      (_, tag: string, key: string) => {
        const max = Number(tag.match(/data-max="(\d+)"/)?.[1] || 24);
        const text = String(values[key] ?? "—");
        const chars = Array.from(
          tag.includes('data-case="upper"') ? text.toUpperCase() : text,
        );
        // Fit identity text to the original lettering box rather than cutting off surnames.
        if (["name","name_first","name_last","name_tape","commander","passenger","signature","handle","github"].includes(key) && chars.length>max && max>=5 && !tag.includes("textLength=")){
          const capacity=max*(tag.includes('data-case="upper"')?.65:.55)
          const units=Math.min(capacity,chars.length*.54)
          return tag.slice(0,-1)+' textLength="'+units.toFixed(2)+'em" lengthAdjust="spacingAndGlyphs">'+escapeXml(chars.join(""))
        }
        return (
          tag +
          escapeXml(
            chars.length > max
              ? [...chars.slice(0, max - 1), "…"].join("")
              : chars.join(""),
          )
        );
      },
    )
    .replace(
      "</svg>",
      () => "<desc>" + escapeXml(name) + " on GitHub</desc></svg>",
    );
}
