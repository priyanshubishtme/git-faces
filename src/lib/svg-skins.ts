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
  const total = langs.reduce((s, l) => s + l.percent, 0) || 1;
  let cursor = x;
  const segs: string[] = [];
  for (const l of langs) {
    const segW = Math.max(4, (l.percent / total) * w);
    segs.push(`<rect x="${cursor.toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="${h}" fill="${escapeXml(l.color)}" />`);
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

export function renderReadmeSkinSvg(
  slug: string,
  profile: ProfileData,
  palette: PaletteId = "dark",
  accent: AccentId = "copper",
): string {
  const t = resolveTheme(palette, accent);
  const name = escapeXml(truncate(profile.name, 30));
  const login = escapeXml(profile.login);
  const bio = escapeXml(truncate(profile.bio || "Building on GitHub. Shipping in the open.", 76));
  const loc = escapeXml(truncate(profile.location || "Earth", 26));
  const contribs = escapeXml(formatCompact(profile.contributions.total));
  const stars = escapeXml(formatCompact(profile.totalStars));
  const repos = escapeXml(formatCompact(profile.publicRepos));
  const followers = escapeXml(formatCompact(profile.followers));
  const streak = escapeXml(profile.contributions.bestStreak);
  const city = escapeXml(profile.weather?.city || profile.location || "Studio");
  const temp = escapeXml(profile.weather ? `${profile.weather.tempC}°C ${profile.weather.condition}` : "Clear sky");
  const topRepo = profile.repos[0];
  const topRepoName = escapeXml(truncate(topRepo?.name || "profile", 26));

  switch (slug) {
    case "pixel-studio": {
      const books = (profile.languages.length ? profile.languages : [{ name: "Code", percent: 100, color: t.accent }])
        .slice(0, 6)
        .map(
          (l, i) =>
            `<rect x="${44 + i * 16}" y="${116 - (i % 3) * 6}" width="12" height="${36 + (i % 3) * 6}" rx="1" fill="${escapeXml(l.color)}" stroke="${t.bg}" stroke-width="1"/>`,
        )
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} Pixel Studio README">
        <style>
          @keyframes twinkle { 0%,100% { opacity: 0.35; } 50% { opacity: 1; } }
          @keyframes blink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
          @keyframes steam { 0% { transform: translateY(0); opacity: 0.7; } 100% { transform: translateY(-14px); opacity: 0; } }
          .star { animation: twinkle 3.2s ease-in-out infinite; }
          .cursor { animation: blink 1.1s steps(1) infinite; }
          .steam { animation: steam 2.8s ease-out infinite; }
        </style>
        <rect width="820" height="300" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <!-- Wall & Floor -->
        <rect x="0" y="218" width="820" height="82" fill="${t.bgAlt}" />
        <line x1="0" y1="218" x2="820" y2="218" stroke="${t.border}" stroke-width="2" />
        <!-- Window with city weather -->
        <rect x="44" y="34" width="150" height="96" rx="4" fill="#182235" stroke="${t.border}" stroke-width="4" />
        <line x1="119" y1="34" x2="119" y2="130" stroke="${t.border}" stroke-width="3" />
        <line x1="44" y1="82" x2="194" y2="82" stroke="${t.border}" stroke-width="3" />
        <circle class="star" cx="68" cy="54" r="2" fill="#FFF3D6" />
        <circle class="star" cx="96" cy="64" r="1.5" fill="#FFF3D6" style="animation-delay:0.8s" />
        <circle class="star" cx="152" cy="50" r="2" fill="#FFF3D6" style="animation-delay:1.5s" />
        <circle cx="166" cy="62" r="9" fill="#FBF6EC" opacity="0.9" />
        <rect x="48" y="138" width="142" height="18" rx="2" fill="${t.surface}" />
        <text x="56" y="151" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkSoft}">${city} · ${temp}</text>
        <!-- Bookshelf (languages) -->
        <rect x="34" y="160" width="120" height="8" fill="${t.border}" />
        <g transform="translate(0, 68)">${books}</g>
        <!-- Desk & Monitor -->
        <rect x="260" y="206" width="290" height="16" rx="2" fill="${t.surface}" stroke="${t.border}" />
        <rect x="284" y="222" width="14" height="58" fill="${t.border}" />
        <rect x="512" y="222" width="14" height="58" fill="${t.border}" />
        <rect x="308" y="96" width="194" height="104" rx="4" fill="#0B0F12" stroke="${t.border}" stroke-width="4" />
        <rect x="394" y="200" width="22" height="8" fill="${t.border}" />
        <text x="322" y="120" font-family="ui-monospace, monospace" font-size="10" fill="${t.add}">$ git log -1 --oneline</text>
        <text x="322" y="138" font-family="ui-monospace, monospace" font-size="10" fill="#F4F6FA">feat: ${topRepoName}</text>
        <text x="322" y="156" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">commits: ${contribs} · stars: ${stars}</text>
        <text x="322" y="176" font-family="ui-monospace, monospace" font-size="10" fill="${t.accent}">&gt; shipping<tspan class="cursor">_</tspan></text>
        <!-- Coffee mug with steam -->
        <rect x="520" y="188" width="16" height="18" rx="2" fill="${t.accent}" />
        <path class="steam" d="M524 184 Q528 176 524 170" stroke="${t.inkMute}" stroke-width="1.5" fill="none" />
        <path class="steam" d="M532 184 Q536 176 532 170" stroke="${t.inkMute}" stroke-width="1.5" fill="none" style="animation-delay:1s" />
        <!-- Right info panel -->
        <text x="590" y="58" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.4">PIXEL STUDIO</text>
        <text x="590" y="92" font-family="system-ui, sans-serif" font-size="26" font-weight="600" fill="${t.ink}">${name}</text>
        <text x="590" y="114" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">@${login}</text>
        <line x1="590" y1="132" x2="780" y2="132" stroke="${t.border}" />
        <text x="590" y="158" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">REPOS     ${repos}</text>
        <text x="590" y="180" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">STARS     ${stars}</text>
        <text x="590" y="202" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">ACTIVITY  ${contribs}</text>
        <text x="590" y="224" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">STREAK    ${streak}d best</text>
        <text x="590" y="264" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">BUILT WITH GITFACES</text>
      </svg>`;
    }

    case "contribution-city": {
      const days = profile.contributions.days.slice(-140);
      const maxC = Math.max(1, ...days.map((d) => d.count));
      const cols = 14;
      const rows = 10;
      const towers: string[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const d = days[(r * cols + c) % days.length];
          const val = d ? d.count : 0;
          const h = Math.max(6, Math.round((val / maxC) * 76) + (val > 0 ? 10 : 0));
          const sx = 390 + (c - r) * 18;
          const sy = 112 + (c + r) * 9;
          const lvl = val === 0 ? 0 : val / maxC > 0.7 ? 4 : val / maxC > 0.4 ? 3 : val / maxC > 0.15 ? 2 : 1;
          const topColor = t.heat[lvl];
          const leftColor = t.isDark ? "#1C212B" : "#D6CBB8";
          const rightColor = t.isDark ? "#12161E" : "#C3B6A2";
          towers.push(`<g>
            <polygon points="${sx},${sy - h} ${sx + 14},${sy + 7 - h} ${sx},${sy + 14 - h} ${sx - 14},${sy + 7 - h}" fill="${topColor}" />
            <polygon points="${sx - 14},${sy + 7 - h} ${sx},${sy + 14 - h} ${sx},${sy + 14} ${sx - 14},${sy + 7}" fill="${leftColor}" opacity="0.92" />
            <polygon points="${sx + 14},${sy + 7 - h} ${sx},${sy + 14 - h} ${sx},${sy + 14} ${sx + 14},${sy + 7}" fill="${rightColor}" opacity="0.95" />
          </g>`);
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="310" viewBox="0 0 820 310" role="img" aria-label="${name} Contribution City">
        <rect width="820" height="310" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <g>${towers.join("")}</g>
        <text x="36" y="54" font-family="ui-monospace, monospace" font-size="11" fill="${t.accent}" letter-spacing="1.5">CONTRIBUTION CITY</text>
        <text x="36" y="96" font-family="system-ui, sans-serif" font-size="30" font-weight="600" fill="${t.ink}">${name}</text>
        <text x="36" y="120" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">@${login} · ${loc}</text>
        <text x="36" y="168" font-family="system-ui, sans-serif" font-size="34" font-weight="600" fill="${t.ink}">${contribs}</text>
        <text x="36" y="186" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">CONTRIBUTIONS / YEAR</text>
        <text x="36" y="232" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkSoft}">${repos} repos · ${stars} stars · ${streak}d streak</text>
        <text x="36" y="268" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkMute}">HEIGHT = DAILY COMMIT INTENSITY</text>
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
        ${bars}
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
          return `<rect x="${x.toFixed(1)}" y="${244 - h}" width="13" height="${h}" rx="2" fill="${fill}" opacity="${(0.55 + (val / maxW) * 0.45).toFixed(2)}" />`;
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
        ${bars}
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
            <text x="${(cx + rad + 5).toFixed(0)}" y="${(cy + 4).toFixed(0)}" font-family="ui-monospace, monospace" font-size="10" fill="${t.inkSoft}">${escapeXml(truncate(r.name, 14))}</text>
          </g>`;
        })
        .join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="300" viewBox="0 0 820 300" role="img" aria-label="${name} Repo Galaxy">
        <rect width="820" height="300" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <ellipse cx="540" cy="152" rx="210" ry="88" fill="none" stroke="${t.border}" opacity="0.6" />
        <ellipse cx="540" cy="152" rx="135" ry="56" fill="none" stroke="${t.border}" opacity="0.45" />
        ${nodes}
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
        <rect x="18" y="18" width="784" height="264" rx="10" fill="url(#holo)" opacity="0.35" stroke="${t.accent}" stroke-width="1.5" />
        <text x="44" y="54" font-family="ui-monospace, monospace" font-size="11" fill="${t.ink}" letter-spacing="2">COLLECTOR EDITION · ${escapeXml(profile.languages[0]?.name || "BUILDER").toUpperCase()}</text>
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
        <g transform="translate(0, 0)">
          ${renderHeatmapRects(profile, t, 36, 98, 13, 3, 46)}
        </g>
        <rect class="sprite" x="48" y="96" width="14" height="14" rx="2" fill="${t.accent}" stroke="#FFF" stroke-width="1.5" />
        <text x="36" y="240" font-family="ui-monospace, monospace" font-size="11" fill="${t.inkSoft}">${repos} stages cleared  ·  ${stars} stars collected  ·  ${streak}d max combo</text>
      </svg>`;
    }

    case "commit-grid": {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="270" viewBox="0 0 820 270" role="img" aria-label="${name} Commit Grid">
        <rect width="820" height="270" rx="8" fill="${t.bg}" stroke="${t.border}" />
        <text x="36" y="42" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${t.ink}">${name}</text>
        <text x="784" y="42" text-anchor="end" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">@${login} · ${contribs} contributions</text>
        ${renderHeatmapRects(profile, t, 36, 62, 12, 3, 49)}
        ${renderLangBars(profile, t, 36, 198, 748, 8)}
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
        <text x="410" y="144" text-anchor="middle" font-family="system-ui, sans-serif" font-size="44" font-weight="700" letter-spacing="2" fill="${t.ink}">${name.toUpperCase()}</text>
        <text x="410" y="176" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="${t.inkMute}">FEATURING ${repos} REPOS  ·  ${stars} STARS  ·  ${contribs} CONTRIBUTIONS</text>
      </svg>`;
    }

    case "recruiter-ready":
    default: {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="280" viewBox="0 0 820 280" role="img" aria-label="${name} Recruiter-ready README">
        <rect width="820" height="280" rx="6" fill="${t.bg}" stroke="${t.border}" />
        <text x="36" y="42" font-family="ui-monospace, monospace" font-size="10" fill="${t.accent}" letter-spacing="1.6">GITHUB PROFILE · ${loc.toUpperCase()}</text>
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
