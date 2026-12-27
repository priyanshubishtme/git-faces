import { storyRecipe } from "./data-stories.ts";
import { printRecipe } from "./print-collection.ts";
import { resolveTheme } from "./palettes.ts";
import { escapeXml, truncate } from "./utils.ts";
import type {
  ProfileData,
  PaletteId,
  AccentId,
  ReadmeSkinMeta,
} from "./types.ts";

const sets: [string, string, string, PaletteId, AccentId, string][] = [
  [
    "afterglow",
    "Afterglow",
    "Iridescent ribbons, language breakdown and a project grid.",
    "dark",
    "cyan",
    "Creative",
  ],
  [
    "paper-field",
    "Field journal",
    "Botanical linework, a short introduction and a project index.",
    "warm",
    "green",
    "Hiring",
  ],
  [
    "orbit-lab",
    "Orbit Lab",
    "Orbital paths and a miniature city built from public contributions.",
    "jewel",
    "purple",
    "Technical",
  ],
  [
    "tape-deck",
    "Tape Deck",
    "Animated cassette, weekly activity and project highlights.",
    "terminal",
    "green",
    "Open source",
  ],
  [
    "red-shift",
    "Red Shift",
    "A Swiss poster with kinetic typography and a numbered work list.",
    "light",
    "red",
    "Creative",
  ],
  ["prism-steps","Prism Steps","Floating glass tiles, four weeks of activity and a language wheel.","jewel","cyan","Technical"],
  ["coral-press","Coral Press","A kinetic sunburst, star rankings and a compact project index.","warm","red","Open source"],
];
export const collections: ReadmeSkinMeta[] = sets.map(
  ([slug, name, description, previewTheme, , tag], i) => ({
    slug,
    name,
    description,
    previewTheme,
    kind: "readme",
    tier: "free",
    animated: true,
    tags: [tag, "Animated"],
    saves: 0,
    featuredScore: 120 - i,
    palettes: ["dark", "light", "jewel", "warm", "terminal"],
  }),
);
export function recipe(slug: string) {
  const print=storyRecipe(slug)||printRecipe(slug);
  if(print)return print;
  const accent =
    sets.find((d) => d[0] === slug)?.[4] ||
    (/city|pixel|holo|aqua/.test(slug)
      ? "cyan"
      : /grid|terminal|garden/.test(slug)
        ? "green"
        : /night|neon|galaxy/.test(slug)
          ? "purple"
          : "copper");
  const type = /city|orbit|garden|alpine|mountain/.test(slug)
    ? "city"
    : /grid|terminal|tape|pixel|carbon|night/.test(slug)
      ? "signal"
      : /coral-press|paper|editorial|red-shift|journal|recruiter|index|swiss/.test(slug)
        ? "index"
        : "spectrum";
  const layout =
    type === "index" ? "list" : type === "signal" ? "table" : "cards";
  // Choose a complementary pair of cards, keeping the gallery, Studio and export in sync.
  const cards = slug==="prism-steps"?["cadence","ring"]
    : slug==="coral-press"?["reach","rhythm"]
    : /orbit|city|garden|alpine|mountain/.test(slug) ? ["heatmap","ring"]
    : /terminal|grid|carbon/.test(slug) ? ["rhythm","languages"]
    : /tape|pixel|playable/.test(slug) ? ["snake","streak"]
    : /recruiter|showcase|signature/.test(slug) ? ["overview","pin"]
    : /paper|editorial|journal/.test(slug) ? ["languages","pulse"]
    : /afterglow|galaxy|night/.test(slug) ? ["ring","rhythm"]
    : /red-shift|swiss/.test(slug) ? ["trophies","heatmap"]
    : [["stats","pulse"],["ring","streak"],["overview","snake"],["trophies","languages"],
       ["rhythm","pin"],["heatmap","stats"],["spotlight","ring"],["pulse","streak"]]
      [Array.from(slug).reduce((n,ch)=>(n*31+ch.charCodeAt(0))%8,0)];
  const [first,last] = cards;
  const sections =
    type === "city"
      ? ["hero", "insight", "about", first, "repos", last]
      : type === "index"
        ? ["hero", "about", first, "repos", "insight", last]
        : type === "signal"
          ? ["hero", first, "repos", "insight", last]
          : ["hero", "about", "insight", first, "repos", last];
  return { type, accent, layout, sections } as const;
}
const repeat = (n: number, f: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
export function collectionArt(
  slug: string,
  p: ProfileData,
  palette: PaletteId,
  accent: AccentId,
) {
  const panel = slug.startsWith("insight-");
  if (!panel && !sets.some((d) => d[0] === slug)) return;
  const { ink, bg, accent: a, isDark } = resolveTheme(palette, accent);
  const kind = slug.slice(8);
  const text = (
    x: number,
    y: number,
    v: string | number,
    size = 17,
    weight = 480,
    color = ink,
    font = "monospace",
  ) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" font-family="${font}">${escapeXml(String(v))}</text>`;
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    r = 10,
    o = 1,
  ) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`;
  const days = p.contributions.days.slice(-112);
  const peak = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((n, d) => n + d.count, 0);
  const frame = (
    h: number,
    body: string,
    label: string,
  ) => `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${h}" viewBox="0 0 960 ${h}" role="img" aria-label="${escapeXml(label)}">
 <defs><radialGradient id="b" cx="85%" cy="25%" r="67%"><stop stop-color="${a}" stop-opacity=".25"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient><linearGradient id="v" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${isDark ? "#eefaff" : "#132137"}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
 <style>@keyframes float{to{transform:translateY(-7px)}}@keyframes wave{to{stroke-dashoffset:240}}@keyframes turn{to{transform:rotate(360deg)}}.lift{animation:float 4s ease-in-out alternate infinite}.dash{stroke-dasharray:174 66;animation:wave 13s linear infinite}.turn{transform-box:fill-box;transform-origin:center;animation:turn 10s linear infinite}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
 ${rect(0, 0, 960, h, bg, 20)}${rect(0, 0, 960, h, "url(#b)", 20)}${body}</svg>`;
  if (panel) {
    const c = p.contributions;
    if (kind === "city") {
      const towers = days
        .map(({ count }, i) => {
          const x = i % 16,
            y = Math.floor(i / 16),
            h = 3 + Math.sqrt(count / peak) * 80;
          return `<g transform="translate(${567 + (x - y) * 18} ${91 + (x + y) * 9 - h})"><path d="M-17 0l17 8v${h}l-17 -8Z" fill="${a}" opacity=".55"/><path d="M17 0l-17 8v${h}l17 -8Z" fill="${a}" opacity=".34"/><path d="M-17 0l17 -8 17 8 -17 8Z" fill="${count ? ink : a}" opacity="${count ? 0.85 : 0.32}"/></g>`;
        })
        .join("");
      return frame(
        304,
        text(38, 51, "ACTIVITY  /  " + days.length + " DAYS") +
          text(38, 160, total, 84, 750, ink, "system-ui") +
          text(40, 198, "contributions", 23, 550, ink, "system-ui") +
          text(40, 263, "Best streak  /  " + c.bestStreak + " days") +
          towers,
        "Contribution city",
      );
    }
    const metrics = [
      [p.publicRepos, "Repositories"],
      [p.totalStars, "Stars earned"],
      [c.total, "Contributions"],
      [c.activeDays, "Active days"],
    ];
    const row = metrics
      .map(
        ([n, label], i) =>
          text(40 + i * 230, 75, n, 39, 700, ink, "system-ui") +
          text(40 + i * 230, 106, label, 16),
      )
      .join("");
    if (kind === "signal")
      return frame(
        268,
        row +
          days
            .map((d, i) => {
              const h = 4 + Math.sqrt(d.count / peak) * 79;
              return rect(
                38 + i * 7.88,
                217 - h,
                5.6,
                h,
                a,
                2,
                d.count ? 1 : 0.21,
              );
            })
            .join("") +
          text(
            38,
            246,
            days.length + " DAYS   /   " + total + " CONTRIBUTIONS",
            14,
          ),
        "Activity signal",
      );
    if (kind === "index") return frame(139, row, "Public GitHub summary");
    return frame(
      296,
      row +
        p.languages
          .slice(0, 4)
          .map((l, i) => {
            const x = 38 + (i % 2) * 455,
              y = 147 + Math.floor(i / 2) * 66;
            return (
              text(x, y + 14, l.name) +
              " " +
              text(x + 325, y + 14, l.percent + "%") +
              rect(x, y + 29, 413, 9, ink, 5, 0.11) +
              rect(x, y + 29, (413 * l.percent) / 100, 9, l.color, 5)
            );
          })
          .join(""),
      "Public GitHub metrics and language mix",
    );
  }
  let art = "";
  switch (slug) {
    case "prism-steps":
      art='<g class="lift">'+repeat(8,i=>`<path transform="translate(735 ${68+i*25})" d="M-148 0 0 -62 148 0 0 62Z" fill="url(#v)" fill-opacity=".18" stroke="${a}" stroke-width="2"/>`)+'</g>'
      break
    case "coral-press":
      art='<g class="turn">'+repeat(36,i=>`<path transform="rotate(${10*i} 740 156)" d="M740 108 L731 10 747 19Z" fill="${a}"/>`)+'</g>'+text(705,167,"01",36,750)
      break
    case "afterglow":
      art = repeat(
        72,
        (i) =>
          `<ellipse cx="${580 + i * 5}" cy="${165 + 48 * Math.cos(i * 0.093)}" rx="57" ry="122" transform="rotate(${i * 3} ${580 + i * 5} ${165 + 48 * Math.cos(i * 0.093)})" stroke="url(#v)" fill="none" opacity=".74"/>`,
      );
      break;
    case "paper-field":
      art = repeat(
        5,
        (i) =>
          `<g transform="translate(742 332) rotate(${i * 16 - 37}) scale(${0.8 + Math.sin(i) * 0.19})" fill="none" stroke="${a}" stroke-width="2"><path d="M0 0Q-18 -155 0 -310"/>${repeat(12, (j) => `<path transform="translate(-7 ${-(j * 21 + 13)}) scale(${1 - j / 15})" d="M0 0Q-64 0 -67 -72Q0 -48 0 0Q68 -20 67 -80Q5 -54 0 0Z"/>`)}</g>`,
      );
      break;
    case "orbit-lab":
      art = `<circle cx="758" cy="152" r="99" fill="url(#v)"/><circle cx="770" cy="137" r="91" fill="${bg}"/>${repeat(10, (i) => `<ellipse class="dash" cx="750" cy="151" rx="${151 + i * 9}" ry="${25 + 3 * i}" fill="none" stroke="${a}" transform="rotate(-24 750 151)"/>`)}`;
      break;
    case "tape-deck":
      art = `<g transform="translate(574 50) rotate(6 157 100)">${rect(0, 0, 315, 207, a, 16)}${rect(14, 14, 287, 150, bg, 10)}${text(35, 45, "SIDE A  /  " + p.publicRepos + " REPOS", 16)}${repeat(2, (i) => `<g class="turn"><circle cx="${86 + i * 142}" cy="103" r="40" fill="none" stroke="${a}" stroke-width="14" stroke-dasharray="13 5"/></g>`)}<path d="M64 207l16 -29h153l17 29Z" fill="${bg}"/></g>`;
      break;
    default:
      art = repeat(
        16,
        (i) =>
          `<path d="M${520 + i * 25} 300l104 -300" stroke="${a}" stroke-width="${4 + i * 1.22}"/>`,
      );
  }
  const name = truncate(p.name || p.login, 26);
  return frame(
    312,
    `<g class="lift">${art}</g>` +
      text(40, 55, "@" + truncate(p.login, 36), 18) +
      text(
        38,
        158,
        name,
        Math.min(64, 690 / name.length),
        slug === "paper-field" ? 480 : 750,
        ink,
        slug === "paper-field" ? "Georgia, serif" : "system-ui",
      ) +
      text(
        40,
        204,
        truncate(p.bio || p.location || "GitHub profile", 44),
        18,
        450,
        ink,
        "system-ui",
      ) +
      rect(40, 245, 32, 5, a) +
      text(
        88,
        254,
        truncate(
          p.languages
            .slice(0, 3)
            .map((l) => l.name)
            .join("  /  ") || "PUBLIC WORK",
          39,
        ),
        16,
      ),
    p.name + " profile",
  );
}
