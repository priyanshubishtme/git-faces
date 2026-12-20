import type { ProfileData } from "./types.ts";
import { escapeXml, truncate } from "./utils.ts";

function repeat(n: number, fn: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => fn(i)).join("");
}
export function sculpture(slug: string, p: ProfileData) {
  switch (slug) {
    case "cherry-loop":
      return '<b>'+repeat(116,i=>{
        const a=i*Math.PI/58
        const r=22+8*Math.cos(3*a)
        return `<i style="--x:${(r*Math.cos(a*2)).toFixed(2)}cqw;--y:${(r*Math.sin(a*2)).toFixed(2)}cqw;--z:${(15*Math.sin(a*3)).toFixed(2)}cqw"></i>`
      })+'</b>'
    case "night-library":
      return '<b>'+p.repos.slice(0,8).map((r,i)=>`<i style="--delay:${i*-.63}s;--h:${49+i%3*5}cqw;--color:${["#b75436","#284353","#d2a457","#867aa7"][i%4]}"><span>${escapeXml(truncate(r.name,21))}</span><small>0${i+1}</small></i>`).join("")+'</b>'
    case "copper-wave":
      return '<svg viewBox="0 0 1000 244">'+repeat(62,i=>`<path d="M-10 ${100+i*1.8} Q180 ${i*5-50} 390 ${100+82*Math.sin(i/21)} T730 ${104+90*Math.cos(i/20)} Q930 ${i*5-70} 1010 170" fill="none" stroke="var(--accent)" stroke-opacity=".72" style="animation-delay:${-i*.07}s"/>`)+'</svg>'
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
  "cherry-loop": scene+`
@keyframes tumble{from{transform:rotateX(-15deg) rotateZ(-40deg)}to{transform:rotateX(345deg) rotateZ(320deg)}}
.art b{animation:tumble 35s linear infinite;transform:rotateZ(-30deg)}
.art:after{content:"";position:absolute;bottom:4%;left:20%;width:60%;height:8%;background:radial-gradient(ellipse,#6b291943,transparent 69%);filter:blur(5px)}
.art b i{height:16cqw;width:16cqw;left:42%;top:42%;transform:translate3d(var(--x),var(--y),var(--z));border-radius:50%;background:radial-gradient(ellipse at 30% 24%,#ffdace 1%,var(--accent) 21%,#820518 54%,#380613 72%,#ee576b);box-shadow:inset -1cqw -1cqw 3cqw #1b0314aa}
h1{font-size:clamp(42px,6vw,92px);letter-spacing:-.08em}
.cta{background:var(--accent)}
@media(min-width:760px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:30px}.repo-card{min-height:220px;padding:32px}.repo-card:nth-child(even){translate:0 30px}}
.repo-card:nth-child(3n+1){background:var(--accent);color:var(--bg)}
.repo-card:nth-child(3n+1) :is(p,.repo-meta,.mono){color:inherit}
`,
  "night-library": scene+`
.art{perspective:1100px}
.art b{display:flex;justify-content:center;align-items:end;bottom:22%;transform:rotateY(-26deg) rotateX(-8deg);animation:scan 10s ease-in-out alternate infinite}
@keyframes scan{to{transform:rotateY(24deg) rotateX(7deg)}}
.art b:after{content:"";position:absolute;width:92%;height:3cqw;background:linear-gradient(#efbf76,#513327);bottom:-3cqw;box-shadow:0 3cqw 6cqw #f2984936}
.art b i{position:relative;height:var(--h);width:9cqw;background:linear-gradient(90deg,#0008,transparent 24%,#ffffff28 52%,#0007),var(--color);border-radius:1cqw;transform-style:preserve-3d;animation:read 5s ease infinite alternate;animation-delay:var(--delay)}
@keyframes read{to{transform:translateZ(6cqw) translateY(-2cqw)}}
.art b i:before{content:"";position:absolute;inset:0 0 auto;height:18cqw;background:repeating-linear-gradient(90deg,#fdf5dc,#f9e6c0 .4cqw,#a89373 .45cqw);transform:rotateX(-90deg);transform-origin:top}
.art b i:after{content:"";position:absolute;inset:0 auto 0 100%;width:18cqw;transform:rotateY(90deg);transform-origin:left;background:linear-gradient(90deg,#0006,#0001),var(--color)}
.art b i span{display:block;writing-mode:vertical-rl;font:2.9cqw Georgia;color:white;padding:4cqw 3cqw;text-shadow:0 1px 4px black}
.art b i small{position:absolute;bottom:2cqw;left:2cqw;color:white;font-size:2.1cqw}
h1{font:normal clamp(41px,6vw,73px)/1 Georgia;letter-spacing:-.05em}.grid{grid-template-columns:1fr;gap:0}.repo-card{border-width:1px 0 0;border-radius:0;padding-inline:0}.repo-head strong{font:normal 30px Georgia;color:var(--accent)}
`,
  "copper-wave":scene+`
.art{float:none;width:100%;aspect-ratio:1000/244;margin:-20px auto 16px}
.art path{animation:ripple 5s ease-in-out alternate infinite}
@keyframes ripple{to{transform:translateY(17px) scaleY(.86)}}
main{text-align:center}h1,.lead{margin-inline:auto}h1{max-width:23ch}.grid,.langs{text-align:left}
.grid{counter-reset:entry}.repo-card{padding:24px;border-radius:0;border-width:0 0 1px}
.repo-card:before{counter-increment:entry;content:counter(entry,decimal-leading-zero);font:18px monospace;color:var(--accent);display:block;margin-bottom:24px}
`,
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
