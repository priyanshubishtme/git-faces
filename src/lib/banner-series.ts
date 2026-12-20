import { escapeXml, truncate } from "./utils.ts";
import {resolveTheme} from "./palettes.ts"
import type { ReadmeSkinMeta, ProfileData, PaletteId, AccentId } from "./types.ts";

const designs = [
  [
    "alpine-dawn",
    "Alpine Dawn",
    "Layered peaks and a warm rising sun.",
    "#fbeac9",
    "#38211d",
    "#e74d24",
  ],
  [
    "spectral-twist",
    "Spectral Twist",
    "An iridescent ribbon of light on black.",
    "#0c0b17",
    "#fbfaff",
    "#c396ff",
  ],
  [
    "night-transit",
    "Night Transit",
    "A subway map of the languages you use.",
    "#0a2330",
    "#e8f7ed",
    "#f9c96f",
  ],
  [
    "contribution-tide",
    "Contribution Tide",
    "A waveform based on your last 90 days of public activity.",
    "#062822",
    "#e5fff6",
    "#61ffc7",
  ],
  [
    "carbon-print",
    "Carbon Print",
    "A graphic personal stamp in bold orange.",
    "#ff672e",
    "#241d1a",
    "#301314",
  ],
  [
    "lunar-archive",
    "Lunar Archive",
    "An eclipse and fine orbital lines in cold blue.",
    "#091228",
    "#fff",
    "#74bdff",
  ],
  [
    "index-sheet",
    "Index Sheet",
    "File tabs and your top three public projects.",
    "#eeeae1",
    "#202327",
    "#1552a4",
  ],
  [
    "block-garden",
    "Block Garden",
    "Isometric blocks grown from your last 49 contribution days.",
    "#e2f2d1",
    "#133326",
    "#16734e",
  ],
];
export const series: ReadmeSkinMeta[] = designs.map(
  ([slug, name, description], i) => ({
    slug,
    name,
    description,
    animated: true,
    tier: "free",
    kind: "readme",
    tags: ["Animated", "Creative", "Open source"],
    previewTheme: [0, 4, 6, 7].includes(i) ? "light" : "dark",
    palettes: ["light","dark","terminal","jewel","warm"],
    saves: 0,
    featuredScore: 107 - i,
  }),
);
const repeat = (length: number, fn: (i: number) => string) =>
  Array.from({ length }, (_, i) => fn(i)).join("");
export function seriesArt(slug: string, p: ProfileData,palette:PaletteId,token:AccentId) {
  const d = designs.find((row) => row[0] === slug);
  if (!d) return;
  const theme=resolveTheme(palette,token)
  const original=series.find(s=>s.slug===slug)?.previewTheme===palette
  const bg=original?d[3]:theme.bg
  const ink=original?d[4]:theme.ink
  const accent=token==="copper"&&original?d[5]:theme.accent
  const title = escapeXml(truncate(p.name, 24)),
    user = escapeXml(p.login);
  const text = (x: number, y: number, s: string, size = 17, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-family="monospace">${escapeXml(s)}</text>`;
  let art = "";
  switch (slug) {
    case "alpine-dawn":
      art =
        `<circle class="lift" cx="825" cy="140" r="96" fill="${accent}"/>` +
        ["#e99d58", "#c45939", "#683636", "#243737"]
          .map(
            (c, j) =>
              `<path d="M400 360 ${repeat(41, (i) => `L${400 + i * 16} ${260 + j * 41 - i * 2.5 + Math.sin(i * 0.34 + j * 4) * 32 + Math.cos(6.9 * i) * 14}`)} V360Z" fill="${c}"/>`,
          )
          .join("");
      break;
    case "spectral-twist":
      art = repeat(
        48,
        (i) =>
          `<ellipse cx="${620 + i * 7}" cy="${175 + Math.sin(i / 7) * 54}" rx="46" ry="102" fill="none" stroke="hsl(${172 + i * 3},96%,73%)" stroke-width="2" transform="rotate(${-40 + i * 2} ${620 + i * 7} ${175 + Math.sin(i / 7) * 54})"/>`,
      );
      break;
    case "night-transit":
      art = p.languages
        .slice(0, 4)
        .map(
          (l, i) =>
            `<path d="M515 ${80 + i * 63} h85 l80 -30 H1024" fill="none" stroke="${l.color}" stroke-width="8"/><circle cx="600" cy="${80 + i * 63}" r="10" fill="#fff"/>${text(700, 81 + i * 63, l.name, 16)}`,
        )
        .join("");
      break;
    case "contribution-tide": {
      const days = p.contributions.days.slice(-90),
        max = Math.max(1, ...days.map((day) => day.count));
      art =
        days
          .map((v, i) => {
            const h = 5 + (218 * v.count) / max;
            return `<rect x="${510 + i * 5}" y="${173 - h / 2}" width="4" height="${h}" rx="2" fill="${accent}" opacity="${v.count ? 1 : 0.42}"/>`;
          })
          .join("") +
        text(
          510,
          316,
          "90 DAYS / " +
            days.reduce((n, d) => n + d.count, 0) +
            " CONTRIBUTIONS",
          15,
        );
      break;
    }
    case "carbon-print":
      art = `<g class="stamp">${repeat(54, (i) => `<path transform="rotate(${(i * 360) / 54} 774 174)" d="M774 13v42" stroke="${ink}" stroke-width="6"/>`)}<circle cx="774" cy="174" r="109" fill="${ink}"/><text text-anchor="middle" x="774" y="220" fill="${bg}" font-weight="900" font-size="130">${escapeXml(p.login[0]?.toUpperCase() || "G")}</text></g>`;
      break;
    case "lunar-archive":
      art = `<defs><radialGradient id="halo"><stop stop-color="white"/><stop offset=".5" stop-color="${accent}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><circle cx="777" cy="177" r="211" fill="url(#halo)"/><circle cx="766" cy="166" r="105" fill="#091226"/>${repeat(7, (i) => `<ellipse cx="777" cy="177" rx="${177 + i * 15}" ry="43" transform="rotate(-23 777 177)" stroke="#bedcff" stroke-opacity=".6" fill="none"/>`)}`;
      break;
    case "index-sheet":
      art = p.repos
        .slice(0, 3)
        .map(
          (r, i) =>
            `<g transform="translate(${553 + 18 * i},${42 + i * 83})"><path d="M0 0h150l25 18h210v100H0Z" fill="${["#527ac6", "#adc3f2", "#ff9763"][i]}"/>${text(22, 57, "0" + (i + 1) + "  /  " + truncate(r.name, 23), 18,"#101828")}</g>`,
        )
        .join("");
      break;
    case "block-garden": {
      const days = p.contributions.days.slice(-49),
        peak = Math.max(1, ...days.map((v) => v.count));
      art = days
        .map((v, i) => {
          const x = i % 7,
            y = Math.floor(i / 7),
            h = 6 + (v.count / peak) * 106;
          return `<g transform="translate(${768 + (x - y) * 29} ${104 + (x + y) * 16 - h})"><path d="M-27 0l27 15v${h}l-27 -15Z" fill="#278c60"/><path d="M27 0l-27 15v${h}l27 -15Z" fill="#14422f"/><path d="M-27 0l27 15 27 -15 -27 -15Z" fill="${v.count ? "#6ff0a3" : "#b2d8ac"}"/></g>`;
        })
        .join("");
      break;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="350" viewBox="0 0 1024 350" role="img" aria-label="${title} GitHub profile">
 <style>@keyframes motion{to{transform:translateY(-7px)}}@keyframes turn{to{transform:rotate(360deg)}}.visual{animation:motion 4s ease-in-out infinite alternate}.stamp{transform-origin:774px 174px;animation:turn 55s linear infinite}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
 <rect width="1024" height="350" rx="16" fill="${bg}"/><g class="visual">${art}</g>
 ${text(44, 61, "GITHUB  /  @" + truncate(p.login, 30), 15, ink)}
 <text x="42" y="172" font-size="${Math.min(58, 675 / Math.max(1, Math.min(p.name.length, 24)))}" fill="${ink}" font-family="system-ui,sans-serif" font-weight="700">${title}</text>
 ${text(
   44,
   212,
   truncate(
     p.languages
       .slice(0, 3)
       .map((l) => l.name)
       .join(" · ") || "@" + p.login,
     39,
   ),
 )}
 <path d="M44 260h355" stroke="${accent}" stroke-width="4"/>
 <text x="44" y="302" fill="${ink}" font-size="16" font-family="monospace">${p.publicRepos} REPOS   /   ${p.totalStars} STARS   /   ${p.contributions.total} CONTRIBUTIONS</text>
 <title>@${user}</title></svg>`;
}
