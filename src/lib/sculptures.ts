import type { ProfileData } from "./types.ts";
import { escapeXml, truncate } from "./utils.ts";

function repeat(n: number, fn: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => fn(i)).join("");
}
export function sculpture(slug: string, p: ProfileData) {
  switch (slug) {
    case "folio-carousel":
      return (
        "<b>" +
        p.repos
          .slice(0, 8)
          .map(
            (r, i, a) =>
              `<i style="--a:${(i * 360) / a.length}deg;--tone:${(i * 43 + 12) % 360}"><span>№ 0${i + 1} / ${escapeXml(r.language || "Code")}</span><em>${escapeXml(truncate(r.name, 22))}</em><span>★ ${r.stars}</span></i>`,
          )
          .join("") +
        "</b><small>" +
        (p.repos.length ? "PROJECT INDEX" : "@" + escapeXml(p.login)) +
        "</small>"
      );
    case "violet-drift":
      return (
        "<b>" +
        repeat(
          56,
          (i) =>
            `<i style="--a:${(i * 360) / 56}deg;--b:${50 * Math.sin((i * Math.PI) / 7)}deg;--h:${254 + Math.round(50 * Math.sin((i * Math.PI) / 28))}"></i>`,
        ) +
        "</b>"
      );
    case "terrain-lab": {
      const days = p.contributions.days.slice(-105);
      const max = Math.max(1, ...days.map((v) => v.count));
      return (
        "<b>" +
        days
          .map(
            (v, i) =>
              `<i style="--x:${i % 15};--y:${Math.floor(i / 15)};--level:${Math.sqrt(v.count / max).toFixed(3)};--t:${-i * 0.047}s"></i>`,
          )
          .join("") +
        "</b><small>" +
        days.length +
        " DAYS / " +
        days.reduce((s, v) => s + v.count, 0) +
        " CONTRIBUTIONS</small>"
      );
    }
    default:
      return "";
  }
}
const scene = `
.art{perspective:940px;container-type:inline-size}
.art b{position:absolute;inset:0;transform-style:preserve-3d}
.art b i{position:absolute;font-style:normal}
.art small{align-self:end;font:11px monospace;letter-spacing:.18em;color:var(--accent);margin-bottom:4%}
main:has(.art:hover) .art b{animation-play-state:paused}
.art{pointer-events:auto}
.repo-card{border-radius:16px;overflow-wrap:anywhere;min-width:0}
.repo-head strong{font-size:clamp(19px,2vw,27px);letter-spacing:-.04em}
.repo-card:hover{transform:perspective(850px) rotateX(4deg) translateY(-5px);border-color:var(--accent)}
@supports(animation-timeline:view()){
@keyframes revealWork{from{opacity:.45;translate:0 26px}to{opacity:1;translate:0 0}}
.repo-card{animation:revealWork linear both;animation-timeline:view();animation-range:entry 0% entry 75%}
}
`;
export const sculptureStyles: Record<string, string> = {
  "folio-carousel":
    scene +
    `
@keyframes browse{from{transform:rotateX(-14deg) rotateY(-10deg)}to{transform:rotateX(-14deg) rotateY(-370deg)}}
.art b{animation:browse 34s linear infinite;transform:rotateX(-14deg) rotateY(-10deg)}
.art i{inset:32% 38%;transform:rotateY(var(--a)) translateZ(32cqw);background:linear-gradient(125deg,#ffffff61,transparent),hsl(var(--tone) 82% 66%);color:#20180e;border-radius:1.5cqw;box-shadow:inset 0 0 0 1px #19171466,0 9px 16px #41251817;display:flex;flex-direction:column;justify-content:space-between;padding:2cqw;overflow:hidden}
.art i:before{position:absolute;content:"";width:65%;aspect-ratio:1;top:28%;left:17%;border:2cqw double #231c1745;border-radius:50%}
.art span{font:1.45cqw monospace}
.art em{font:bold 3.1cqw/1 system-ui;letter-spacing:-.05em;z-index:1}
h1{font:normal clamp(45px,6vw,82px)/.98 Georgia;letter-spacing:-.055em}
.grid{grid-template-columns:1fr;gap:0}
.repo-card{border-radius:0;border-width:1px 0 0;padding:23px 0}
@media(min-width:760px){.repo-card{display:grid;grid-template-columns:1fr 1.3fr .7fr;align-items:center;gap:28px}}
`,
  "violet-drift":
    scene +
    `
body{background:radial-gradient(ellipse at 70% 20%,#331d6366,transparent 39%),var(--bg)}
@keyframes drift3d{0%{transform:rotateX(28deg) rotateY(-25deg) rotateZ(0deg)}50%{transform:rotateX(-32deg) rotateY(38deg) rotateZ(180deg)}100%{transform:rotateX(28deg) rotateY(-25deg) rotateZ(360deg)}}
.art b{animation:drift3d 26s infinite linear;transform:rotateX(28deg) rotateY(-25deg)}
.art i{inset:34% 43%;transform:rotateZ(var(--a)) translateY(-27cqw) rotateY(var(--b)) rotateX(46deg);background:linear-gradient(130deg,#fff,hsl(var(--h) 93% 70%) 30%,#130d2b 58%,#80eaff 90%);border:1px solid #ffffff60;border-radius:50% 50% 24% 24%;box-shadow:0 0 2cqw #8e49f333}
.cta{background:var(--accent);box-shadow:0 0 38px #a692fe32}
.repo-card{background:linear-gradient(130deg,#ffffff12,transparent)}
@media(min-width:760px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.repo-card:nth-child(4n+1),.repo-card:nth-child(4n){grid-column:span 2}}
`,
  "terrain-lab":
    scene +
    `
@keyframes orbitTerrain{to{transform:rotateX(58deg) rotateZ(-29deg)}}
.art b{inset:30% 10%;transform:rotateX(58deg) rotateZ(23deg);animation:orbitTerrain 11s ease-in-out infinite alternate}
.art i{left:calc(var(--x)*6.66%);top:calc(var(--y)*14%);width:5cqw;height:5cqw;transform-style:preserve-3d;--depth:calc(1cqw + var(--level)*21cqw);transform:translateZ(var(--depth));background:color-mix(in srgb,#35524f,var(--accent) calc(100% * var(--level)));border:1px solid #affce355}
.art i:before,.art i:after{position:absolute;content:"";background:linear-gradient(#317a67,#102e28);height:var(--depth);width:100%;top:100%;transform-origin:top;transform:rotateX(-90deg)}
.art i:after{top:0;left:100%;background:linear-gradient(#61cf9a,#123935);transform-origin:0 0;transform:rotateZ(90deg) rotateX(-90deg)}
h1{font-family:monospace;font-size:clamp(35px,5.1vw,72px)}
.stats{border:1px solid var(--line);padding:24px}
.stat-num{color:var(--accent)}
.repo-card{border-radius:0;border-top:2px solid var(--accent)}
`,
};
