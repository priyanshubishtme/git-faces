import type { ProfileData } from "./types.ts";
import type { ResolvedTheme } from "./palettes.ts";
import { escapeXml, truncate } from "./utils.ts";

export function activityArt(
  type: "snake" | "pulse" | "spotlight",
  p: ProfileData,
  t: ResolvedTheme,
) {
  const label = escapeXml(p.login);
  const days = p.contributions.days.slice(-196);
  const max = Math.max(1, ...days.map((d) => d.count));
  const green = t.heat[4];
  const head = (
    title: string,
  ) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 252" width="820" height="252" role="img" aria-label="${title} for ${label}" font-family="ui-monospace,monospace" fill="${t.ink}">
 <rect width="820" height="252" rx="18" fill="${t.bg}"/>
 <text x="30" y="35" font-size="15" font-weight="bold">${title}</text>
 <text x="790" y="35" text-anchor="end" fill="${t.inkSoft}" font-size="13">@${label}</text>
 <style>@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>`;
  if (type === "spotlight") {
    return (
      head("Project spotlight") +
      p.repos
        .slice(0, 3)
        .map(
          (repo, i) => `<g transform="translate(${30 + i * 256},62)">
 <rect width="247" height="162" rx="12" fill="${t.surface}" stroke="${t.border}"/>
 <text x="16" y="35" font-size="16" font-weight="bold">${escapeXml(truncate(repo.name, 21))}</text>
 <text x="16" y="74" font-size="13" fill="${t.inkSoft}">${escapeXml(truncate(repo.description || "Open source", 26))}</text>
 <circle cx="21" cy="130" r="5" fill="${t.accent}"/>
 <text x="34" y="135" font-size="13">${escapeXml(truncate(repo.language || "Code", 14))}</text>
 <text x="232" y="135" text-anchor="end" font-size="13">★ ${repo.stars}</text></g>`,
        )
        .join("") +
      "</svg>"
    );
  }
  if (type === "pulse") {
    return (
      head("Recent activity") +
      days
        .slice(-60)
        .map((d, i) => {
          const height = 4 + (145 * d.count) / max;
          return `<rect x="${32 + i * 12.7}" y="${210 - height}" width="9" height="${height}" rx="4" fill="${t.accent}" opacity=".8" style="animation:rise 3s ${i * 0.042}s infinite;transform-box:fill-box;transform-origin:bottom"><title>${escapeXml(d.date)} · ${d.count}</title></rect>`;
        })
        .join("") +
      "<style>@keyframes rise{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.55);opacity:.45}}</style></svg>"
    );
  }
  // Serpentine path visits all 28 weeks in chronological column order.
  const path: string[] = [];
  const cells = days
    .map((day, index) => {
      const week = Math.floor(index / 7);
      const row = week % 2 ? 6 - (index % 7) : index % 7;
      const x = 37 + week * 27,
        y = 69 + row * 25;
      path.push(x + " " + y);
      const level = day.count
        ? Math.min(4, Math.ceil(4 * Math.sqrt(day.count / max)))
        : 0;
      return `<rect x="${x - 10}" y="${y - 10}" width="21" height="21" rx="5" fill="${t.heat[level]}" style="animation:trail 15s ${(index * 15) / days.length}s infinite"><title>${escapeXml(day.date)} · ${day.count}</title></rect>`;
    })
    .join("");
  const trail = Array.from({ length: 10 }, (_, i) => {
    const r = 6 + i * 0.63;
    return `<circle r="${r}" fill="${i === 9 ? t.ink : green}" stroke="${t.bg}" stroke-width="1.5" opacity="${0.42 + i * 0.063}" style="transform:translate(${37+i*1.6}px,${69+i*4}px);animation:run 15s linear ${(i-10)*0.05}s infinite"/>`;
  }).join("");
  return (
    head("Contribution snake") +
    `<style>@keyframes trail{0%,100%{opacity:1}4%,45%{opacity:.14}72%{opacity:1}}@keyframes run{${path.map((pos, i) => ((i * 100) / Math.max(path.length - 1, 1)).toFixed(2) + "%{transform:translate(" + pos.replace(" ", "px,") + "px)}").join("")}}</style>${cells}<g>${trail}</g></svg>`
  );
}
