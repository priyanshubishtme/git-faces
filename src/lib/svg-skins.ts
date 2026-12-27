import {storyArt} from "./data-stories.ts";
import {printArt} from "./print-collection.ts";
import {collectionArt} from "./collections.ts";
import {seriesArt} from "./banner-series.ts";
import {renderCommunity} from "./community-render.ts";
import { resolveTheme } from "./palettes.ts";
import type { AccentId, PaletteId, ProfileData } from "./types.ts";
import { escapeXml, formatCompact, truncate } from "./utils.ts";

function renderHeatmapRects(
  profile: ProfileData,
  theme: ReturnType<typeof resolveTheme>,
  x0: number,
  y0: number,
  cell = 9,
  gap = 2,
  maxWeeks = 34,
): string {
  const days = profile.contributions.days.slice(-maxWeeks * 7);
  const maxCount = Math.max(1, ...days.map((d) => d.count));
  const out: string[] = [];

  for (let i = 0; i < days.length; i++) {
    const col = Math.floor(i / 7);
    const row = i % 7;
    const c = days[i].count;
    let level = 0;
    if (c > 0) {
      const ratio = c / maxCount;
      level = ratio > 0.72 ? 4 : ratio > 0.45 ? 3 : ratio > 0.2 ? 2 : 1;
    }
    out.push(
      `<rect x="${x0 + col * (cell + gap)}" y="${y0 + row * (cell + gap)}" width="${cell}" height="${cell}" rx="2" fill="${theme.heat[level]}" />`,
    );
  }
  return out.join("");
}

function renderLangBars(
  profile: ProfileData,
  theme: ReturnType<typeof resolveTheme>,
  x: number,
  y: number,
  w: number,
  h = 8,
): string {
  const langs = profile.languages.slice(0, 5);
  if (langs.length === 0) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${theme.border}" />`;
  }
  const total = 100;
  let cursor = x;
  const segs: string[] = [];
  for (const l of langs) {
    const segW = Math.max(4, (l.percent / total) * w);
    segs.push(
      `<rect x="${cursor.toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="${h}" fill="${escapeXml(l.color)}" />`,
    );
    cursor += segW;
  }
  const legend = langs
    .slice(0, 4)
    .map((l, i) => {
      const lx = x + i * Math.min(130, w / 4);
      return `<g transform="translate(${lx.toFixed(0)}, ${y + h + 16})">
        <circle cx="4" cy="-4" r="3.5" fill="${escapeXml(l.color)}" />
        <text x="12" y="0" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" fill="${theme.inkSoft}">${escapeXml(truncate(l.name, 10))} ${l.percent}%</text>
      </g>`;
    })
    .join("");
  return `<clipPath id="lang-clip-${x}-${y}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" /></clipPath>
    <g clip-path="url(#lang-clip-${x}-${y})">${segs.join("")}</g>${legend}`;
}

function renderPixelAvatarSilhouette(x0: number, y0: number, size: number, color: string): string {
  const grid = [
    "0000111110000",
    "0001122211000",
    "0011233321100",
    "0012344432100",
    "0012343432100",
    "0012333332100",
    "0001233321000",
    "0000122210000",
    "0001122211000",
    "0012333332110",
    "0123344433211",
    "0123344433210",
    "0012233322100",
  ];
  const shades = ["#102016", "#165028", "#238636", "#39D353", "#7BFF92"];
  const rects: string[] = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = Number(grid[r][c]);
      const fill = v === 0 ? "#101814" : v === 4 ? shades[4] : v === 3 ? shades[3] : v === 2 ? shades[2] : color || shades[1];
      rects.push(
        `<rect x="${x0 + c * (size + 2)}" y="${y0 + r * (size + 2)}" width="${size}" height="${size}" rx="2" fill="${fill}" opacity="${v === 0 ? 0.55 : 0.95}" />`,
      );
    }
  }
  return rects.join("");
}

export function renderReadmeSkinSvg(
  slug: string,
  profile: ProfileData,
  palette: PaletteId = "dark",
  accent: AccentId = "copper",
): string {
  const artwork=storyArt(slug,profile,palette,accent)||printArt(slug,profile,palette,accent)||collectionArt(slug,profile,palette,accent)||seriesArt(slug,profile,palette,accent)||renderCommunity(slug,profile);
  if(artwork)return artwork;
  const t = resolveTheme(palette, accent);
  const name = escapeXml(truncate(profile.name, 26));
  const upperName = escapeXml(truncate(profile.name.toUpperCase(), 20));
  const login = escapeXml(profile.login);
  const bio = escapeXml(truncate(profile.bio || "Building on GitHub. Shipping in the open.", 74));
  const loc = escapeXml(truncate(profile.location || "Earth", 24));
  const contribs = escapeXml(formatCompact(profile.contributions.total));
  const stars = escapeXml(formatCompact(profile.totalStars));
  const repos = escapeXml(formatCompact(profile.publicRepos));
  const followers = escapeXml(formatCompact(profile.followers));
  const streak = escapeXml(profile.contributions.bestStreak);
  const activeDays = escapeXml(profile.contributions.activeDays);
  const busiest = escapeXml(profile.contributions.busiestDay?.count ?? 0);
  const city = escapeXml(profile.weather?.city || profile.location || "Studio");
  const temp = escapeXml(profile.weather ? `${profile.weather.tempC}°C ${profile.weather.condition}` : "GitHub");
  const topRepo = profile.repos[0];
  const topRepoName = escapeXml(truncate(topRepo?.name || "profile", 22));

  switch (slug) {
    case "pixel-studio": {
      const books = (profile.languages.length ? profile.languages : [{ name: "Code", percent: 100, color: t.accent }])
        .slice(0, 6)
        .map(
          (l, i) =>
            `<rect x="${560 + i * 16}" y="${168 - (i % 3) * 6}" width="12" height="${34 + (i % 3) * 6}" rx="1" fill="${escapeXml(l.color)}" stroke="#1B2130" stroke-width="1"/>`,
        )
        .join("");
      const commitFeed = profile.repos.slice(0, 4).map((r, i) => {
        const line = `${truncate(r.name, 14)}: ${truncate(r.description || "updated", 20)}`;
        return `<text x="314" y="${174 + i * 13}" font-family="ui-monospace, monospace" font-size="9" fill="${i === 1 ? "#7BFF92" : "#E6D99A"}">${escapeXml(line)}</text>`;
      }).join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="320" viewBox="0 0 820 320" role="img" aria-label="${name} Pixel Studio README">
        <style>
          @keyframes cloudDrift { 0%,100% { transform: translateX(0); } 50% { transform: translateX(8px); } }
          @keyframes blink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
          .cloud { animation: cloudDrift 6s ease-in-out infinite; }
          .caret { animation: blink 1s steps(1) infinite; }
        </style>
        <!-- Room walls & floor matching cozy studio -->
        <rect width="820" height="320" rx="8" fill="#1F2433" />
        <rect x="0" y="236" width="820" height="84" fill="#171A24" />
        <line x1="0" y1="236" x2="820" y2="236" stroke="#2D3448" stroke-width="3" />
        <!-- Window with daytime/weather view -->
        <rect x="44" y="54" width="178" height="126" rx="4" fill="#4BA3E3" stroke="#2D3448" stroke-width="6" />
        <rect class="cloud" x="62" y="88" width="44" height="16" rx="2" fill="#FFFFFF" opacity="0.92" />
        <rect class="cloud" x="150" y="72" width="24" height="24" rx="2" fill="#FFD447" />
        <line x1="133" y1="54" x2="133" y2="180" stroke="#2D3448" stroke-width="5" />
        <line x1="44" y1="118" x2="222" y2="118" stroke="#2D3448" stroke-width="5" />
        <rect x="44" y="180" width="178" height="14" rx="2" fill="#32394D" />
        <text x="52" y="191" font-family="ui-monospace, monospace" font-size="9" fill="#DCE5F7">${city} · ${temp}</text>
        <!-- Wall Banner with Name -->
        <rect x="278" y="42" width="268" height="44" rx="3" fill="#FFF7D6" stroke="#2D3448" stroke-width="3" />
        <text x="412" y="72" text-anchor="middle" font-family="ui-monospace, monospace" font-size="20" font-weight="700" letter-spacing="1.5" fill="#111318">${upperName}</text>
        <!-- Wall Clock -->
        <circle cx="628" cy="64" r="22" fill="#FFF7D6" stroke="#2D3448" stroke-width="4" />
        <line x1="628" y1="64" x2="628" y2="49" stroke="#111318" stroke-width="3" />
        <line x1="628" y1="64" x2="640" y2="68" stroke="#C4572B" stroke-width="2.5" />
        <!-- Bookshelf (Top Languages) -->
        <rect x="548" y="198" width="126" height="9" fill="#6D4B34" />
        ${books}
        <!-- Cozy Potted Plant -->
        <rect x="172" y="256" width="38" height="32" rx="2" fill="#7D4A31" />
        <rect x="184" y="220" width="14" height="38" fill="#3D9A50" />
        <rect x="166" y="228" width="18" height="12" fill="#4DB862" />
        <rect x="198" y="214" width="18" height="12" fill="#4DB862" />
        <!-- Desk & Monitor -->
        <rect x="242" y="232" width="330" height="14" rx="2" fill="#735139" />
        <rect x="266" y="246" width="16" height="58" fill="#4F3727" />
        <rect x="532" y="246" width="16" height="58" fill="#4F3727" />
        <rect x="300" y="128" width="218" height="104" rx="4" fill="#0B0F12" stroke="#363E52" stroke-width="5" />
        <text x="314" y="152" font-family="ui-monospace, monospace" font-size="9" fill="#52D970">$ gh repo list</text>
        ${commitFeed}
        <text x="314" y="225" font-family="ui-monospace, monospace" font-size="9" fill="#9DA7BD">${contribs} contributions · ${stars} stars<tspan class="caret">_</tspan></text>
        <!-- Mug & Sleeping Cat -->
        <rect x="598" y="252" width="44" height="22" rx="4" fill="#3A4256" />
        <text x="646" y="248" font-family="ui-monospace, monospace" font-size="11" fill="#A0ABC4">z</text>
        <text x="656" y="236" font-family="ui-monospace, monospace" font-size="9" fill="#7D88A3">z</text>
        <!-- Status line -->
        <text x="30" y="306" font-family="ui-monospace, monospace" font-size="10" fill="#7D88A3">@${login} · Pixel Studio · made with GitFaces</text>
      </svg>`;
    }

    case "signature-profile": {
      const langPills = profile.languages.slice(0, 4).map((l, i) => {
        const px = 148 + i * 112;
        return `<g transform="translate(${px}, 168)">
          <rect width="102" height="26" rx="13" fill="#0E1722" stroke="#283C54" />
          <text x="51" y="17" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="#DCE9FA">${escapeXml(truncate(l.name, 10))}</text>
        </g>`;
      }).join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="250" viewBox="0 0 820 250" role="img" aria-label="${name} Signature profile">
        <defs>
          <radialGradient id="sig-glow" cx="15%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#0E9AA7" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#071019" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="820" height="250" rx="14" fill="#071019" stroke="#1E344D" stroke-width="2" />
        <rect width="820" height="250" rx="14" fill="url(#sig-glow)" />
        <!-- Circular monogram avatar -->
        <style>@keyframes trace{to{stroke-dashoffset:-314}}</style>
        <circle cx="84" cy="118" r="50" fill="none" stroke="${t.accent}" stroke-width="2" stroke-dasharray="45 269" style="animation:trace 5s linear infinite"/>
        <circle cx="84" cy="118" r="46" fill="#0F2032" stroke="#2FC3D4" stroke-width="3" />
        <text x="84" y="130" text-anchor="middle" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${escapeXml(profile.login.slice(0, 2).toUpperCase())}</text>
        <!-- Handle & Title -->
        <text x="148" y="84" font-family="ui-monospace, monospace" font-size="13" fill="#7EA6C4">@${login}</text>
        <text x="148" y="128" font-family="system-ui, sans-serif" font-size="38" font-weight="700" letter-spacing="-0.8" fill="#FFFFFF">${name}</text>
        <text x="148" y="152" font-family="ui-monospace, monospace" font-size="13" fill="#9BB3CB">${bio}</text>
        ${langPills}
        <!-- Right side Stars readout -->
        <text x="720" y="114" text-anchor="middle" font-family="ui-monospace, monospace" font-size="34" font-weight="700" fill="#46D6E8">${stars}</text>
        <text x="720" y="134" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1.8" fill="#89A4BE">TOTAL STARS</text>
        <text x="720" y="160" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="#5D7893">${repos} repos · ${contribs} acts</text>
      </svg>`;
    }

    case "commit-grid": {
      const topLang = escapeXml(profile.languages[0]?.name || "Code");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="310" viewBox="0 0 820 310" role="img" aria-label="${name} Commit Grid">
        <rect width="820" height="310" rx="10" fill="#060D09" stroke="#1B3C26" stroke-width="1.5" />
        <!-- Pixel art portrait built from contribution squares -->
        <rect x="28" y="28" width="218" height="218" rx="10" fill="#0B1610" stroke="#1D442A" />
        ${renderPixelAvatarSilhouette(44, 42, 12, "#238636")}
        <!-- Right column: whoami and history -->
        <text x="276" y="54" font-family="ui-monospace, monospace" font-size="12" fill="#55C970">~/${login} $ whoami</text>
        ${renderHeatmapRects(profile, { ...t, heat: ["#132619", "#1E5B30", "#2A8A45", "#39C85C", "#78FF96"] }, 276, 68, 7, 2, 34)}
        <text x="276" y="166" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="#F0FFF4">${topLang} developer</text>
        <text x="276" y="190" font-family="ui-monospace, monospace" font-size="12" fill="#70A880">📍 ${loc}  ·  @${login}</text>
        <!-- Commit history -->
        <rect x="276" y="210" width="516" height="72" rx="6" fill="#0A140F" stroke="#1E422B" />
        <text x="292" y="232" font-family="ui-monospace, monospace" font-size="11" fill="#5D8A6B">$ git log --graph --oneline --decorate</text>
        <style>@keyframes sweep{0%,100%{transform:translateY(0)}50%{transform:translateY(194px)}}</style>
        <rect x="38" y="40" width="196" height="3" fill="#6fff94" opacity=".66" style="animation:sweep 6s ease-in-out infinite"/>
        <circle cx="298" cy="256" r="4" fill="#39D353" />
        <text x="310" y="260" font-family="ui-monospace, monospace" font-size="12" fill="#78FF96">b362a42 <tspan fill="#E3FFE9">(HEAD -&gt; main)</tspan> ${repos} repos · ${stars} stars · ${contribs} contribs</text>
        <text x="28" y="276" font-family="ui-monospace, monospace" font-size="10" fill="#467554">Best streak: ${streak} days · Active: ${activeDays} days</text>
      </svg>`;
    }

    case "contribution-city": {
      const days = profile.contributions.days.slice(-140);
      const maxC = Math.max(1, ...days.map((d) => d.count));
      const cols = 28;
      const rows = 4;
      const towers: string[] = [];
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const d = days[(c * rows + r) % days.length];
          const val = d ? d.count : 0;
          const h = Math.max(5, Math.round((val / maxC) * 70) + (val > 0 ? 8 : 0));
          const sx = 300 + c * 15 - r * 14;
          const sy = 220 - c * 4 + r * 9;
          const lvl = val === 0 ? 0 : val / maxC > 0.72 ? 4 : val / maxC > 0.45 ? 3 : val / maxC > 0.2 ? 2 : 1;
          const topColors = ["#11382E", "#1A6B57", "#2AA387", "#53D8B8", "#B2FFEE"];
          towers.push(`<g style="transform-box:fill-box;transform-origin:bottom;animation:tower 7s -${c*.14}s infinite">
            <polygon points="${sx},${sy - h} ${sx + 9},${sy + 4 - h} ${sx},${sy + 8 - h} ${sx - 9},${sy + 4 - h}" fill="${topColors[lvl]}" />
            <polygon points="${sx - 9},${sy + 4 - h} ${sx},${sy + 8 - h} ${sx},${sy + 8} ${sx - 9},${sy + 4}" fill="#0D4336" opacity="0.92" />
            <polygon points="${sx + 9},${sy + 4 - h} ${sx},${sy + 8 - h} ${sx},${sy + 8} ${sx + 9},${sy + 4}" fill="#072B22" opacity="0.95" />
          </g>`);
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="310" viewBox="0 0 820 310" role="img" aria-label="${name} Contribution City">
        <defs>
          <linearGradient id="city-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#06221C" />
            <stop offset="100%" stop-color="#0B332A" />
          </linearGradient>
        </defs>
        <rect width="820" height="310" rx="10" fill="url(#city-bg)" stroke="#185C4C" />
        <style>@keyframes tower{0%,65%,100%{transform:scaleY(1)}80%{transform:scaleY(.65)}}</style><g>${towers.join("")}</g>
        <text x="36" y="54" font-family="ui-monospace, monospace" font-size="11" fill="#53D8B8" letter-spacing="1.6">CONTRIBUTION CITY</text>
        <text x="36" y="106" font-family="system-ui, sans-serif" font-size="42" font-weight="700" fill="#FFFFFF">${contribs}</text>
        <text x="36" y="128" font-family="ui-monospace, monospace" font-size="12" fill="#9BD8C8">contributions in the last year</text>
        <text x="36" y="160" font-family="ui-monospace, monospace" font-size="11" fill="#6BB6A3">${activeDays} active days</text>
        <text x="36" y="178" font-family="ui-monospace, monospace" font-size="11" fill="#6BB6A3">Busiest day: ${busiest}</text>
        <text x="36" y="276" font-family="ui-monospace, monospace" font-size="11" fill="#4E9583">@${login} · Every building is a day; taller means more contributions.</text>
      </svg>`;
    }

    case "showcase": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="290" viewBox="0 0 820 290" role="img" aria-label="${name} Showcase">
        <rect width="820" height="290" rx="8" fill="#0B0F14" stroke="#222C38" />
        <text x="410" y="64" text-anchor="middle" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">${name}</text>
        <text x="410" y="90" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="#8A99AD">@${login} · ${loc}</text>
        <line x1="60" y1="116" x2="760" y2="116" stroke="#1E2833" />
        <g text-anchor="middle">
          <text x="150" y="164" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${repos}</text>
          <text x="150" y="186" font-family="ui-monospace, monospace" font-size="10" fill="#7D8DA3">REPOS</text>
          <text x="320" y="164" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${stars}</text>
          <text x="320" y="186" font-family="ui-monospace, monospace" font-size="10" fill="#7D8DA3">STARS</text>
          <text x="490" y="164" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#3FB950">${contribs}</text>
          <text x="490" y="186" font-family="ui-monospace, monospace" font-size="10" fill="#7D8DA3">CONTRIBUTIONS</text>
          <text x="670" y="164" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${followers}</text>
          <text x="670" y="186" font-family="ui-monospace, monospace" font-size="10" fill="#7D8DA3">FOLLOWERS</text>
        </g>
        ${renderLangBars(profile, { ...t, inkSoft: "#B8C4D4" }, 60, 224, 700, 8)}
      </svg>`;
    }

    case "wow-profile": {
      const dots: string[] = [];
      for (let i = 0; i < 65; i++) {
        const cx = 560 + (i % 13) * 16;
        const cy = 54 + Math.floor(i / 13) * 16;
        dots.push(`<circle style="animation:lit 3s -${i*.12}s infinite" cx="${cx}" cy="${cy}" r="${(i % 3) + 1.5}" fill="${i % 5 === 0 ? "#4AD66D" : "#58A6FF"}" opacity="${(0.25 + ((i * 7) % 10) / 14).toFixed(2)}" />`);
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="290" viewBox="0 0 820 290" role="img" aria-label="${name} Wow profile">
        <rect width="820" height="290" rx="8" fill="#090D14" stroke="#223045" />
        <style>@keyframes lit{50%{opacity:.13}}</style>${dots.join("")}
        <text x="44" y="54" font-family="ui-monospace, monospace" font-size="11" fill="#58A6FF" letter-spacing="1.6">IDENTITY, WITH SIGNAL</text>
        <text x="44" y="122" font-family="system-ui, sans-serif" font-size="48" font-weight="700" letter-spacing="-1.5" fill="#FFFFFF">${name}</text>
        <text x="44" y="152" font-family="ui-monospace, monospace" font-size="13" fill="#8EA2BA">@${login} · ${bio}</text>
        <line x1="44" y1="186" x2="776" y2="186" stroke="#1E2B3D" />
        <text x="44" y="226" font-family="ui-monospace, monospace" font-size="13" fill="#E6EDF3">${repos} repos   ·   ${stars} stars   ·   ${contribs} contribs   ·   ${streak}d streak</text>
        <text x="44" y="256" font-family="ui-monospace, monospace" font-size="11" fill="#4AD66D">$ echo &quot;What moves the work&quot; &amp;&amp; git push</text>
      </svg>`;
    }

    case "cinematic":
    case "night-city": {
      const bars = Array.from({ length: 30 }).map((_, i) => {
        const h = 24 + ((i * 29 + profile.publicRepos * 7) % 108);
        return `<rect style="transform-origin:bottom;transform-box:fill-box;animation:play 3s -${i*.14}s infinite" x="${40 + i * 24.5}" y="${228 - h}" width="16" height="${h}" rx="1" fill="${i % 4 === 0 ? t.accent : i % 3 === 0 ? "#46D6E8" : "#1C293B"}" opacity="${(0.38 + (h / 132) * 0.55).toFixed(2)}" />`;
      }).join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="280" viewBox="0 0 820 280" role="img" aria-label="${name} ${slug}">
        <rect width="820" height="280" rx="8" fill="#070A12" stroke="#1F2B40" />
        <style>@keyframes play{50%{transform:scaleY(.62)}}</style>${bars}
        <rect width="820" height="280" rx="8" fill="#070A12" opacity="0.38" />
        <text x="44" y="52" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="2">${escapeXml(slug.toUpperCase().replace("-", " "))}</text>
        <text x="44" y="114" font-family="system-ui, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">${name}</text>
        <text x="44" y="142" font-family="ui-monospace, monospace" font-size="12" fill="#A0B2C8">@${login} · ${contribs} contributions · ${stars} stars</text>
        <text x="44" y="256" font-family="ui-monospace, monospace" font-size="11" fill="#6F8299">Featured: ${topRepoName}  ·  ${repos} public repos</text>
      </svg>`;
    }

    case "crt-terminal": {
      const repoLines = profile.repos
        .slice(0, 4)
        .map(
          (r, i) =>
            `<text x="36" y="${198 + i * 20}" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">  ${escapeXml(truncate(r.name, 22).padEnd(24, " "))} ★ ${String(r.stars).padEnd(5, " ")} ${escapeXml(r.language || "—")}</text>`,
        )
        .join("");
      const bars = ["#D14B3B", "#C4572B", "#E6B800", "#2F8F4E", "#0E9AA7", "#7C4DFF"]
        .map((c, i) => `<rect x="${630 + i * 24}" y="26" width="22" height="8" fill="${c}" />`)
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} CRT Terminal">
        <defs>
          <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="820" y2="0" stroke="#000" stroke-opacity="0.16" stroke-width="1" />
          </pattern>
        </defs>
        <style>
          @keyframes caret { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
          .caret { animation: caret 1s steps(1) infinite; }
        </style>
        <rect width="820" height="300" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="2" />
        <style>@keyframes play{50%{transform:scaleY(.62)}}</style>${bars}
        <text x="36" y="34" font-family="ui-monospace, monospace" font-size="11" fill="${t.add}">GITFACES OS v1.0 · TTY0</text>
        <line x1="36" y1="46" x2="784" y2="46" stroke="${t.border}" />
        <text x="36" y="76" font-family="ui-monospace, monospace" font-size="13" fill="${t.add}">$ whoami</text>
        <text x="36" y="98" font-family="ui-monospace, monospace" font-size="15" font-weight="700" fill="${t.ink}">${name} (@${login})</text>
        <text x="36" y="120" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">${bio}</text>
        <text x="36" y="150" font-family="ui-monospace, monospace" font-size="12" fill="${t.add}">STATS: repos=${repos}  stars=${stars}  followers=${followers}  contribs=${contribs}</text>
        <text x="36" y="176" font-family="ui-monospace, monospace" font-size="12" fill="${t.accent}">$ ls -l ~/featured-repos</text>
        ${repoLines}
        <text x="36" y="282" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkMute}">$ _<tspan class="caret">█</tspan></text>
        <rect width="820" height="300" rx="8" fill="url(#scan)" pointer-events="none" />
      </svg>`;
    }

    case "neon-skyline": {
      const days = profile.contributions.days;
      const weeks: number[] = [];
      for (let i = 0; i < Math.min(36, Math.floor(days.length / 7)); i++) {
        const chunk = days.slice(days.length - (36 - i) * 7, days.length - (35 - i) * 7);
        weeks.push(chunk.reduce((s, d) => s + d.count, 0));
      }
      const maxW = Math.max(1, ...weeks);
      const bars = weeks
        .map((val, i) => {
          const h = Math.max(10, Math.round((val / maxW) * 140));
          const x = 40 + i * 20.5;
          const fill = i % 3 === 0 ? t.accent : i % 2 === 0 ? t.add : t.heat[4];
          return `<rect style="transform-origin:bottom;transform-box:fill-box;animation:play 5s -${i*.14}s infinite" x="${x.toFixed(1)}" y="${244 - h}" width="13" height="${h}" rx="2" fill="${fill}" opacity="${(0.55 + (val / maxW) * 0.45).toFixed(2)}" />`;
        })
        .join("");
      const billboards = profile.languages
        .slice(0, 3)
        .map(
          (l, i) =>
            `<g transform="translate(${460 + i * 108}, 36)">
              <rect width="98" height="34" rx="3" fill="${t.surface}" stroke="${escapeXml(l.color)}" stroke-width="1.5" />
              <text x="10" y="21" font-family="ui-monospace, monospace" font-size="11" fill="${t.ink}">${escapeXml(truncate(l.name, 7))} ${l.percent}%</text>
            </g>`,
        )
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="290" viewBox="0 0 820 290" role="img" aria-label="${name} Neon Skyline">
        <rect width="820" height="290" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <text x="40" y="44" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.4">NEON SKYLINE · 36 WEEKS</text>
        <text x="40" y="76" font-family="system-ui, sans-serif" font-size="28" font-weight="600" fill="${t.ink}">${name}</text>
        ${billboards}
        <style>@keyframes play{50%{transform:scaleY(.62)}}</style>${bars}
        <line x1="40" y1="244" x2="780" y2="244" stroke="${t.border}" stroke-width="1.5" />
        <text x="40" y="268" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkMute}">@${login}  ·  ${contribs} contributions  ·  ${stars} stars  ·  ${repos} public repos</text>
      </svg>`;
    }

    case "repo-galaxy": {
      const reposToPlot = profile.repos.slice(0, 9);
      const maxS = Math.max(1, ...reposToPlot.map((r) => r.stars));
      const nodes = reposToPlot
        .map((r, i) => {
          const angle = (i / Math.max(1, reposToPlot.length)) * Math.PI * 2;
          const rx = 210 - (i % 3) * 44;
          const ry = 88 - (i % 2) * 20;
          const cx = 540 + Math.cos(angle) * rx;
          const cy = 152 + Math.sin(angle) * ry;
          const rad = 5 + (r.stars / maxS) * 14;
          const col = profile.languages.find((l) => l.name === r.language)?.color || t.accent;
          return `<g>
            <line x1="540" y1="152" x2="${cx.toFixed(0)}" y2="${cy.toFixed(0)}" stroke="${t.border}" stroke-dasharray="2 3" />
            <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(rad + 5).toFixed(1)}" fill="${escapeXml(col)}" opacity="0.18" />
            <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad.toFixed(1)}" fill="${escapeXml(col)}" />
            <text text-anchor="${cx>665?"end":"start"}" x="${(cx>665?cx-rad-5:cx+rad+5).toFixed(0)}" y="${(cy + 4).toFixed(0)}" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkSoft}">${escapeXml(truncate(r.name, 14))}</text>
          </g>`;
        })
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} Repo Galaxy">
        <rect width="820" height="300" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <ellipse cx="540" cy="152" rx="210" ry="88" fill="none" stroke="${t.border}" opacity="0.6" />
        <ellipse cx="540" cy="152" rx="135" ry="56" fill="none" stroke="${t.border}" opacity="0.45" />
        ${nodes}
        <style>@keyframes orbit{to{transform:rotate(360deg)}}</style>
        <g style="transform-origin:540px 152px;animation:orbit 10s linear infinite"><circle cx="540" cy="113" r="4" fill="${t.accent}"/><circle cx="540" cy="213" r="3" fill="${t.ink}"/></g>
        <circle cx="540" cy="152" r="14" fill="${t.ink}" />
        <text x="36" y="54" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.4">REPO GALAXY</text>
        <text x="36" y="96" font-family="system-ui, sans-serif" font-size="28" font-weight="600" fill="${t.ink}">${name}</text>
        <text x="36" y="120" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">@${login}</text>
        <text x="36" y="168" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">${repos} orbital repos</text>
        <text x="36" y="190" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">${stars} total stars</text>
        <text x="36" y="212" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">${contribs} contributions</text>
        <text x="36" y="264" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">SIZE = STARS · COLOR = LANGUAGE</text>
      </svg>`;
    }

    case "swiss-bauhaus-poster": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} Swiss-Bauhaus Poster">
        <rect width="820" height="300" rx="4" fill="${t.bg}" stroke="${t.ink}" stroke-width="1.5" />
        <rect x="0" y="0" width="16" height="300" fill="${t.accent}" />
        <line x1="16" y1="62" x2="820" y2="62" stroke="${t.border}" />
        <line x1="560" y1="62" x2="560" y2="300" stroke="${t.border}" />
        <text x="40" y="38" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkMute}" letter-spacing="1.8">PROFILE / NO. 01</text>
        <text x="786" y="38" text-anchor="end" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.4">@${login}</text>
        <text x="40" y="138" font-family="system-ui, sans-serif" font-size="48" font-weight="700" letter-spacing="-1.5" fill="${t.ink}">${name}</text>
        <text x="40" y="172" font-family="system-ui, sans-serif" font-size="14" fill="${t.inkSoft}">${bio}</text>
        ${renderLangBars(profile, t, 40, 212, 480, 10)}
        <text x="588" y="110" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">REPOS</text>
        <text x="588" y="142" font-family="system-ui, sans-serif" font-size="30" font-weight="600" fill="${t.ink}">${repos}</text>
        <text x="704" y="110" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">STARS</text>
        <text x="704" y="142" font-family="system-ui, sans-serif" font-size="30" font-weight="600" fill="${t.ink}">${stars}</text>
        <line x1="560" y1="176" x2="820" y2="176" stroke="${t.border}" />
        <text x="588" y="212" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">CONTRIBUTIONS</text>
        <text x="588" y="246" font-family="system-ui, sans-serif" font-size="34" font-weight="600" fill="${t.accent}">${contribs}</text>
        <text x="588" y="274" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">${streak}d best streak · ${followers} followers</text>
      </svg>`;
    }

    case "holo-card": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} Holo Card">
        <defs>
          <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.45" />
            <stop offset="50%" stop-color="#0E9AA7" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#7C4DFF" stop-opacity="0.45" />
          </linearGradient>
        </defs>
        <rect width="820" height="300" rx="12" fill="${t.bg}" stroke="${t.border}" />
        <style>@keyframes foil{50%{opacity:.75}}</style><rect style="animation:foil 5s ease-in-out infinite" x="18" y="18" width="784" height="264" rx="10" fill="url(#holo)" opacity="0.35" stroke="${t.accent}" stroke-width="1.5" />
        <text x="44" y="54" font-family="ui-monospace, monospace" font-size="11" fill="${t.ink}" letter-spacing="2">COLLECTOR EDITION · ${escapeXml((profile.languages[0]?.name || "BUILDER").toUpperCase())}</text>
        <text x="776" y="54" text-anchor="end" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="${t.accent}">HP ${contribs}</text>
        <text x="44" y="114" font-family="system-ui, sans-serif" font-size="40" font-weight="700" fill="${t.ink}">${name}</text>
        <text x="44" y="140" font-family="ui-monospace, monospace" font-size="13" fill="${t.inkSoft}">@${login} · ${loc}</text>
        <text x="44" y="176" font-family="system-ui, sans-serif" font-size="14" fill="${t.inkSoft}">${bio}</text>
        <rect x="44" y="206" width="160" height="52" rx="4" fill="${t.bg}" stroke="${t.border}" />
        <text x="58" y="226" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">REPOS</text>
        <text x="58" y="248" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${t.ink}">${repos}</text>
        <rect x="220" y="206" width="160" height="52" rx="4" fill="${t.bg}" stroke="${t.border}" />
        <text x="234" y="226" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">STARS</text>
        <text x="234" y="248" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${t.ink}">${stars}</text>
        <rect x="396" y="206" width="160" height="52" rx="4" fill="${t.bg}" stroke="${t.border}" />
        <text x="410" y="226" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">BEST STREAK</text>
        <text x="410" y="248" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${t.add}">${streak} days</text>
        <rect x="572" y="206" width="204" height="52" rx="4" fill="${t.bg}" stroke="${t.border}" />
        <text x="586" y="226" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">SIGNATURE BUILD</text>
        <text x="586" y="248" font-family="ui-monospace, monospace" font-size="13" fill="${t.accent}">${topRepoName}</text>
      </svg>`;
    }

    case "playable-signal": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="270" viewBox="0 0 820 270" role="img" aria-label="${name} Playable Signal">
        <style>
          @keyframes runner { 0% { transform: translateX(0); } 100% { transform: translateX(380px); } }
          .sprite { animation: runner 5.5s linear infinite alternate; }
        </style>
        <rect width="820" height="270" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <text x="36" y="42" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.6">SIGNAL RUN · SCORE ${contribs}</text>
        <text x="36" y="74" font-family="system-ui, sans-serif" font-size="26" font-weight="600" fill="${t.ink}">${name} <tspan font-family="ui-monospace, monospace" font-size="13" fill="${t.inkMute}">@${login}</tspan></text>
        ${renderHeatmapRects(profile, t, 36, 98, 13, 3, 46)}
        <rect class="sprite" x="48" y="96" width="14" height="14" rx="2" fill="${t.accent}" stroke="#FFF" stroke-width="1.5" />
        <text x="36" y="240" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">${repos} stages cleared  ·  ${stars} stars collected  ·  ${streak}d max combo</text>
      </svg>`;
    }

    case "editorial-zine": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="280" viewBox="0 0 820 280" role="img" aria-label="${name} Editorial Zine">
        <rect width="820" height="280" rx="4" fill="${t.bg}" stroke="${t.border}" />
        <text x="40" y="38" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}" letter-spacing="2">ISSUE 2026 · DEVELOPER MONOGRAPH</text>
        <line x1="40" y1="50" x2="780" y2="50" stroke="${t.ink}" stroke-width="1" />
        <text x="40" y="122" font-family="Georgia, serif" font-size="48" font-style="italic" fill="${t.ink}">${name}</text>
        <text x="40" y="156" font-family="system-ui, sans-serif" font-size="14" fill="${t.inkSoft}">${bio}</text>
        <line x1="40" y1="186" x2="780" y2="186" stroke="${t.border}" />
        <text x="40" y="214" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">INDEX</text>
        <text x="40" y="238" font-family="ui-monospace, monospace" font-size="12" fill="${t.ink}">${repos} Repositories   /   ${stars} Stars   /   ${contribs} Contributions   /   ${followers} Followers</text>
        <text x="780" y="256" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="${t.accent}">@${login}</text>
      </svg>`;
    }

    case "title-sequence": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="260" viewBox="0 0 820 260" role="img" aria-label="${name} Title Sequence">
        <rect width="820" height="260" fill="${t.bg}" />
        <rect x="0" y="0" width="820" height="28" fill="#000000" />
        <rect x="0" y="232" width="820" height="28" fill="#000000" />
        <text x="410" y="88" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="4">A GITHUB PRODUCTION</text>
        <style>@keyframes titles{50%{letter-spacing:6px;opacity:.7}}</style><text style="animation:titles 8s ease-in-out infinite" x="410" y="144" text-anchor="middle" font-family="system-ui, sans-serif" font-size="44" font-weight="700" letter-spacing="2" fill="${t.ink}">${upperName}</text>
        <text x="410" y="176" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">FEATURING ${repos} REPOS  ·  ${stars} STARS  ·  ${contribs} CONTRIBUTIONS</text>
      </svg>`;
    }

    case "recruiter-ready":
    default: {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="280" viewBox="0 0 820 280" role="img" aria-label="${name} Recruiter-ready README">
        <rect width="820" height="280" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <text x="36" y="42" font-family="ui-monospace, monospace" font-size="10" fill="${t.accent}" letter-spacing="1.6">GITHUB PROFILE · ${escapeXml(truncate((profile.location||"Earth").toUpperCase(),24))}</text>
        <text x="36" y="82" font-family="system-ui, sans-serif" font-size="32" font-weight="600" letter-spacing="-0.6" fill="${t.ink}">${name}</text>
        <text x="36" y="106" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">@${login}</text>
        <text x="36" y="134" font-family="system-ui, sans-serif" font-size="14" fill="${t.inkSoft}">${bio}</text>
        <line x1="36" y1="156" x2="784" y2="156" stroke="${t.border}" />
        <g transform="translate(36, 174)">
          <text x="0" y="12" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">PUBLIC REPOS</text>
          <text x="0" y="38" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="${t.ink}">${repos}</text>
          <text x="150" y="12" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">TOTAL STARS</text>
          <text x="150" y="38" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="${t.ink}">${stars}</text>
          <text x="300" y="12" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">CONTRIBUTIONS</text>
          <text x="300" y="38" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="${t.add}">${contribs}</text>
          <text x="460" y="12" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">BEST STREAK</text>
          <text x="460" y="38" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="${t.ink}">${streak}d</text>
          <text x="610" y="12" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">FOLLOWERS</text>
          <text x="610" y="38" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="${t.ink}">${followers}</text>
        </g>
        ${renderLangBars(profile, t, 36, 234, 748, 8)}
      </svg>`;
    }
  }
}
