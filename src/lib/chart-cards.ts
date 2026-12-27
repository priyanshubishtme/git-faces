import type { ProfileData } from "./types.ts";
import type { ResolvedTheme } from "./palettes.ts";
import { escapeXml, truncate, formatCompact } from "./utils.ts";
import { statsThemes } from "./stats-themes.ts";

export function cardTheme(base: ResolvedTheme, id?: string): ResolvedTheme {
  if (!id || !Object.hasOwn(statsThemes, id)) return base;
  const [bg, accent, ink, add] = statsThemes[id];
  return {
    ...base,
    bg,
    accent,
    ink,
    add,
    inkMute: ink,
    inkSoft: ink,
    border: ink + "40",
    surface: add + "18",
    heat: [ink + "20", add + "55", add + "88", add + "bb", add],
  };
}

import {panels} from "./live-panels.ts";
export const cards = {
  ...panels,
  overview: [
    "Dashboard",
    "Stars, repositories and contributions with the last 12 weeks of activity.",
  ],
  ring: [
    "Language wheel",
    "Share of public repositories by primary language.",
  ],
  pin: ["Repository pin", "Feature one of the projects in your profile."],
  rhythm: [
    "Weekly rhythm",
    "Compare contributions by day of the week across the available year.",
  ],
  stats: [
    "GitHub stats",
    "Stars, contributions, active days and followers.",
  ],
  languages: [
    "Language bar",
    "Compare your main languages in one horizontal strip.",
  ],
  streak: ["Streak", "Current and longest runs of consecutive active days."],
  snake: [
    "Contribution snake",
    "An animated trail through the last 28 weeks of activity.",
  ],
  pulse: ["Activity pulse", "An animated bar chart of contributions."],
  heatmap: ["Heatmap", "See patterns across your recent contributions."],
  spotlight: ["Project cards", "Three featured projects in a single banner."],
  trophies: ["Milestones", "GitFaces badges based on public profile metrics."],
  cadence: ["Four-week pace", "Compare four consecutive seven-day periods, ending on the last calendar day."],
  reach: ["Repository reach", "Stars and forks across your three most-starred public projects."],
  typing: ["Typing line", "An animated introduction for your profile header."],
};
export type CardId = keyof typeof cards;
export function chart(
  type: "cadence" | "reach" | "overview" | "ring" | "pin" | "rhythm",
  p: ProfileData,
  t: ResolvedTheme,
  repo?: string,
) {
  const label = (
    x: number,
    y: number,
    value: string | number,
    size = 15,
    color = t.ink,
    weight = 500,
  ) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${escapeXml(String(value))}</text>`;
  const frame = (
    body: string,
  ) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="246" viewBox="0 0 600 246" role="img" aria-label="${cards[type][0]} for ${escapeXml(p.login)}" font-family="system-ui,sans-serif">
 <rect x="1" y="1" width="598" height="244" rx="18" fill="${t.bg}" stroke="${t.border}"/>
 ${label(25, 36, cards[type][0], 18, t.accent, 700)}
 <text x="574" y="35" text-anchor="end" font-size="13" fill="${t.ink}">@${escapeXml(p.login)}</text>
 ${body}</svg>`;
  if(type==="cadence"){
    const days=p.contributions.days.slice(-28)
    if(days.length<28)return frame(label(25,124,"Four weeks of history unavailable"))
    const weeks=Array.from({length:4},(_,i)=>days.slice(i*7,i*7+7).reduce((n,d)=>n+d.count,0))
    return frame(weeks.map((count,i)=>{
      const x=25+i*140, h=count*94/Math.max(1,...weeks)
      return `<rect x="${x}" y="68" rx="9" width="126" height="123" fill="${t.ink}" opacity=".08"/>
      <rect x="${x}" y="${191-h}" rx="8" width="126" height="${h}" fill="${t.accent}" opacity="${.45+.17*i}"/>`+
      label(x+8,179-h,count,19,t.ink,700)+label(x+8,219,days[i*7].date.slice(5)+" / 7 days",13)
    }).join(""))
  }
  if(type==="reach"){
    const top=[...p.repos].sort((a,b)=>b.stars-a.stars).slice(0,3)
    if(!top.length)return frame(label(25,124,"No public repositories"))
    return frame(top.map((r,i)=>{
      const y=85+i*57
      return label(26,y,truncate(r.name,25),16,t.ink,650)+label(312,y,formatCompact(r.stars)+" stars",14)+
      label(466,y,formatCompact(r.forks)+" forks",14)+
      `<path d="M26 ${y+15}h548" stroke="${t.border}" stroke-width="5"/><path d="M26 ${y+15}h${548*r.stars/Math.max(1,top[0].stars)}" stroke="${t.accent}" stroke-width="5"/>`
    }).join(""))
  }
  if (type === "pin") {
    const r = repo ? p.repos.find((r) => r.name === repo) : p.repos[0];
    if (!r) return frame(label(25, 125, "No matching repository"));
    const desc = Array.from(r.description || "View this repository on GitHub");
    return frame(
      label(25, 89, truncate(r.name, 28), 27, t.ink, 700) +
        label(25, 130, desc.slice(0, 44).join("")) +
        label(25, 153, truncate(desc.slice(44).join(""), 44)) +
        label(25, 212, truncate(r.language || "Code", 20), 16, t.add) +
        label(270, 212, "★ " + formatCompact(r.stars) + " stars") +
        label(430, 212, formatCompact(r.forks) + " forks"),
    );
  }
  if (type === "ring") {
    let offset = 0;
    const sum = p.languages.length?100:0;
    if (!sum) return frame(label(25, 125, "No public language data"));
    return frame(
      label(106, 149, p.languages.length, 28, t.ink, 700) +
        p.languages
          .slice(0, 6)
          .map((l, i) => {
            const c = /^#[0-9a-f]{6}$/i.test(l.color) ? l.color : t.add;
            const part = (100 * l.percent) / sum;
            const item =
              `<circle cx="116" cy="139" r="72" pathLength="100" transform="rotate(-90 116 139)" stroke="${c}" stroke-width="23" fill="none" stroke-dasharray="${Math.max(0.1, part - 0.65)} 100" stroke-dashoffset="-${offset}"/><circle cx="257" cy="${73 + i * 27}" r="6" fill="${c}"/>` +
              label(279, 78 + i * 27, truncate(l.name, 20)) +
              label(518, 78 + i * 27, l.percent + "%");
            offset += part;
            return item;
          })
          .join(""),
    );
  }
  const days = p.contributions.days;
  if (type === "rhythm") {
    const totals = Array<number>(7).fill(0);
    for (const d of days)
      totals[(new Date(d.date).getUTCDay() + 6) % 7] += d.count;
    return frame(
      totals
        .map((n, i) => {
          const h = (111 * n) / Math.max(1, ...totals);
          return (
            `<rect x="${40 + i * 78}" y="${190 - h}" width="52" height="${h}" rx="7" fill="${n === Math.max(...totals) ? t.add : t.accent}"/>` +
            label(
              48 + i * 78,
              217,
              ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
            ) +
            label(46 + i * 78, 180 - h, formatCompact(n), 13)
          );
        })
        .join(""),
    );
  }
  const weeks = Array.from({ length: 12 }, (_, i) =>
    days
      .slice(-84 + i * 7, i === 11 ? undefined : -77 + i * 7)
      .reduce((s, d) => s + d.count, 0),
  );
  const points = weeks
    .map(
      (n, i) => 26 + i * 49.7 + "," + (212 - (64 * n) / Math.max(1, ...weeks)),
    )
    .join(" ");
  return frame(
    [p.totalStars, p.publicRepos, p.contributions.total]
      .map(
        (n, i) =>
          label(26 + 188 * i, 88, formatCompact(n), 32, t.ink, 700) +
          label(
            26 + 188 * i,
            112,
            ["Stars earned", "Public repos", "Contributions · 1y"][i],
            14,
            t.add,
          ),
      )
      .join("") +
      `<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="${t.accent}" stop-opacity=".52"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></linearGradient></defs>
 <polygon points="26,232 ${points} 573,232" fill="url(#fill)"/><polyline points="${points}" fill="none" stroke="${t.accent}" stroke-linejoin="round" stroke-width="3"/>` +
      label(26, 139, "Weekly contributions  /  12 weeks", 12),
  );
}
