import {chart,cardTheme,type CardId} from "./chart-cards.ts";
import {activityArt} from "./activity-art.ts";
import { resolveTheme } from "./palettes.ts";
import type { AccentId, PaletteId, ProfileData } from "./types.ts";
import { escapeXml, formatCompact, truncate } from "./utils.ts";

export type WidgetType = CardId;
function computeGrade(profile: ProfileData): { grade: string; pct: number } {
  const score =
    Math.min(40, profile.contributions.total / 25) +
    Math.min(30, profile.totalStars / 10) +
    Math.min(20, profile.publicRepos / 1.5) +
    Math.min(10, profile.followers / 20);
  if (score >= 85) return { grade: "S+", pct: 95 };
  if (score >= 70) return { grade: "A+", pct: 86 };
  if (score >= 55) return { grade: "A", pct: 74 };
  if (score >= 40) return { grade: "B+", pct: 62 };
  if (score >= 25) return { grade: "B", pct: 50 };
  return { grade: "C+", pct: 38 };
}

export function renderWidgetSvg(
  type: WidgetType,
  profile: ProfileData,
  options?: {
    palette?: PaletteId;
    accent?: AccentId;
    text?: string;
    theme?:string;repo?:string;
  },
): string {
  const t = cardTheme(resolveTheme(options?.palette ?? "dark", options?.accent ?? "copper"),options?.theme);
  const svg = body();
  const note=profile.source==="sample"?"Sample data":profile.contributions.estimated&& !["pin","spotlight","typing"].includes(type)?(["ring","languages"].includes(type)?"Estimated language share":"Estimated activity"):""
  if(!note||type==="typing")return svg;
  const match=svg.match(/viewBox="0 0 (\d+) (\d+)"/)
  if(!match)return svg
  const [,w,h]=match
  // Extend the original background so attribution stays inside the rounded card.
  return svg.replace(/<rect [^>]*>/,rect=>rect.replace(/height="(\d+)"/,(_,height)=>`height="${Number(height)+22}"`)).replace(match[0],`viewBox="0 0 ${w} ${Number(h)+22}"`).replace(`height="${h}"`,`height="${Number(h)+22}"`).replace("</svg>",`<text x="24" y="${Number(h)+9}" font-family="monospace" font-size="11" fill="${t.ink}">${note}</text></svg>`)
  function body():string {
  const name = escapeXml(truncate(profile.name, 26));
  const login = escapeXml(profile.login);

  switch (type) {
    case "overview": case "rhythm": case "pin": case "ring": return chart(type,profile,t,options?.repo)
    case "snake": case "pulse": case "spotlight": return activityArt(type,profile,t)
    case "stats": {
      const { grade, pct } = computeGrade(profile);
      const circ = 2 * Math.PI * 36;
      const dash = Math.round((pct / 100) * circ);
      return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195" role="img" aria-label="${name} GitHub Stats">
        <rect x="0.5" y="0.5" width="494" height="194" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <text x="24" y="34" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="600" fill="${t.accent}">${name}&apos;s GitHub Stats</text>
        <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12.5" fill="${t.inkSoft}">
          <text x="24" y="68">Total Stars</text><text x="220" y="68" fill="${t.ink}" font-weight="700">${escapeXml(formatCompact(profile.totalStars))}</text>
          <text x="24" y="94">Total Commits</text><text x="220" y="94" fill="${t.ink}" font-weight="700">${escapeXml(formatCompact(profile.contributions.commits))}</text>
          <text x="24" y="120">Pull Requests</text><text x="220" y="120" fill="${t.ink}" font-weight="700">${escapeXml(formatCompact(profile.contributions.prs))}</text>
          <text x="24" y="146">Public Repos</text><text x="220" y="146" fill="${t.ink}" font-weight="700">${escapeXml(formatCompact(profile.publicRepos))}</text>
          <text x="24" y="172">Followers</text><text x="220" y="172" fill="${t.ink}" font-weight="700">${escapeXml(formatCompact(profile.followers))}</text>
        </g>
        <g transform="translate(396, 108)">
          <circle r="36" fill="none" stroke="${t.border}" stroke-width="6" />
          <circle r="36" fill="none" stroke="${t.accent}" stroke-width="6" stroke-dasharray="${dash} ${circ.toFixed(0)}" stroke-linecap="round" transform="rotate(-90)" />
          <text y="7" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="${t.ink}">${grade}</text>
          <text y="54" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">RANK</text>
        </g>
      </svg>`;
    }

    case "streak": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="165" viewBox="0 0 495 165" role="img" aria-label="${name} Contribution Streak">
        <rect x="0.5" y="0.5" width="494" height="164" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <line x1="165" y1="24" x2="165" y2="141" stroke="${t.border}" />
        <line x1="330" y1="24" x2="330" y2="141" stroke="${t.border}" />
        <g text-anchor="middle" font-family="system-ui, sans-serif">
          <text x="82" y="74" font-size="30" font-weight="700" fill="${t.ink}">${escapeXml(formatCompact(profile.contributions.total))}</text>
          <text x="82" y="102" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}">TOTAL</text>
          <text x="82" y="122" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">Last 12 months</text>

          <circle cx="247" cy="64" r="32" fill="none" stroke="${t.accent}" stroke-width="3.5" />
          <text x="247" y="74" font-size="28" font-weight="700" fill="${t.ink}">${escapeXml(profile.contributions.currentStreak)}</text>
          <text x="247" y="114" font-family="ui-monospace, monospace" font-size="11" fill="${t.add}">CURRENT STREAK</text>
          <text x="247" y="132" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">${escapeXml(profile.contributions.activeDays)} active days</text>

          <text x="412" y="74" font-size="30" font-weight="700" fill="${t.ink}">${escapeXml(profile.contributions.bestStreak)}</text>
          <text x="412" y="102" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}">BEST STREAK</text>
          <text x="412" y="122" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">Consecutive days</text>
        </g>
      </svg>`;
    }

    case "languages": {
      const langs = profile.languages.length
        ? profile.languages.slice(0, 6)
        : [{ name: "TypeScript", percent: 100, color: "#3178C6" }];
      const total = langs.reduce((s, l) => s + l.percent, 0) || 1;
      let cursor = 24;
      const barW = 447;
      const barSegs = langs
        .map((l) => {
          const w = Math.max(4, (l.percent / total) * barW);
          const rect = `<rect x="${cursor.toFixed(1)}" y="52" width="${w.toFixed(1)}" height="10" fill="${escapeXml(l.color)}" />`;
          cursor += w;
          return rect;
        })
        .join("");
      const items = langs
        .map((l, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const lx = 24 + col * 230;
          const ly = 94 + row * 28;
          return `<g transform="translate(${lx}, ${ly})">
            <circle cx="5" cy="-4" r="4.5" fill="${escapeXml(l.color)}" />
            <text x="18" y="0" font-family="ui-monospace, monospace" font-size="12" fill="${t.ink}">${escapeXml(truncate(l.name, 14))}</text>
            <text x="195" y="0" text-anchor="end" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">${l.percent}%</text>
          </g>`;
        })
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="175" viewBox="0 0 495 175" role="img" aria-label="${name} Top Languages">
        <rect x="0.5" y="0.5" width="494" height="174" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <text x="24" y="34" font-family="system-ui, sans-serif" font-size="17" font-weight="600" fill="${t.accent}">Most Used Languages</text>
        <clipPath id="w-lang"><rect x="24" y="52" width="${barW}" height="10" rx="5" /></clipPath>
        <g clip-path="url(#w-lang)">${barSegs}</g>
        ${items}
      </svg>`;
    }

    case "typing": {
      const msg = escapeXml(
        truncate(
          options?.text?.trim() ||
            `Hi, I'm ${profile.name} — shipping ${profile.languages[0]?.name || "code"} on GitHub.`,
          68,
        ),
      );
      return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="72" viewBox="0 0 760 72" role="img" aria-label="${msg}">
        <style>
          @keyframes reveal {
            0% { width: 0; }
            50% { width: 720px; }
            90% { width: 720px; }
            100% { width: 0; }
          }
          @keyframes blink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
          .clip-rect { animation: reveal 6.5s steps(44, end) infinite; }
          .caret { animation: blink 0.9s steps(1) infinite; }
        </style>
        <defs>
          <clipPath id="typing-clip"><rect class="clip-rect" x="0" y="0" width="720" height="72" /></clipPath>
        </defs>
        <rect x="0.5" y="0.5" width="759" height="71" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <g clip-path="url(#typing-clip)">
          <text x="24" y="44" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="19" font-weight="600" fill="${t.ink}">
            <tspan fill="${t.accent}">&gt; </tspan>${msg}<tspan class="caret" fill="${t.accent}">_</tspan>
          </text>
        </g>
      </svg>`;
    }

    case "heatmap": {
      const days = profile.contributions.days.slice(-280);
      const maxC = Math.max(1, ...days.map((d) => d.count));
      const cells: string[] = [];
      for (let i = 0; i < days.length; i++) {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const c = days[i].count;
        const lvl = c === 0 ? 0 : c / maxC > 0.72 ? 4 : c / maxC > 0.45 ? 3 : c / maxC > 0.2 ? 2 : 1;
        cells.push(
          `<rect x="${24 + col * 14}" y="${48 + row * 14}" width="11" height="11" rx="2" fill="${t.heat[lvl]}" />`,
        );
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="604" height="170" viewBox="0 0 604 170" role="img" aria-label="${name} Contribution Heatmap">
        <rect x="0.5" y="0.5" width="603" height="169" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <text x="24" y="30" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.2">CONTRIBUTION GRAPH · @${login}</text>
        <text x="580" y="30" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkMute}">${escapeXml(formatCompact(profile.contributions.total))} total</text>
        ${cells.join("")}
      </svg>`;
    }

    case "trophies":
    default: {
      const badges = [
        { title: "STARS", rank: profile.totalStars >= 100 ? "S" : profile.totalStars >= 20 ? "A" : "B", val: formatCompact(profile.totalStars) },
        { title: "COMMITS", rank: profile.contributions.total >= 500 ? "S" : profile.contributions.total >= 200 ? "A" : "B", val: formatCompact(profile.contributions.total) },
        { title: "REPOS", rank: profile.publicRepos >= 25 ? "S" : profile.publicRepos >= 10 ? "A" : "B", val: String(profile.publicRepos) },
        { title: "STREAK", rank: profile.contributions.bestStreak >= 30 ? "S" : profile.contributions.bestStreak >= 10 ? "A" : "B", val: `${profile.contributions.bestStreak}d` },
        { title: "FOLLOWERS", rank: profile.followers >= 100 ? "S" : profile.followers >= 15 ? "A" : "B", val: formatCompact(profile.followers) },
      ];
      const cards = badges
        .map(
          (b, i) => `<g transform="translate(${18 + i * 116}, 20)">
            <rect width="104" height="104" rx="6" fill="${t.surface}" stroke="${b.rank === "S" ? t.accent : t.border}" />
            <text x="52" y="24" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">${b.title}</text>
            <text x="52" y="64" text-anchor="middle" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="${b.rank === "S" ? t.accent : t.add}">${b.rank}</text>
            <text x="52" y="88" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="${t.ink}">${escapeXml(b.val)}</text>
          </g>`,
        )
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="604" height="144" viewBox="0 0 604 144" role="img" aria-label="${name} GitHub Trophies">
        <rect x="0.5" y="0.5" width="603" height="143" rx="6" fill="${t.bg}" stroke="${t.border}" />
        ${cards}
      </svg>`;
    }
  }
}
}
