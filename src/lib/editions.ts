import type { PortfolioSkinMeta, ProfileData } from "./types.ts";
import { escapeXml, truncate } from "./utils.ts";

import {sculptureStyles,sculpture} from "./sculptures.ts"
const catalog: [
  string,
  string,
  PortfolioSkinMeta["style"],
  string,
  string,
  string,
  string,
][] = [
  ["cherry-loop","Cherry Loop","3D","#fbf4ee","#221514","#bd1936","A polished crimson knot with a soft shadow and a staggered gallery."],
  ["night-library","Night Library","3D","#0c1521","#fcf4e4","#ffbd74","Your projects as a rotating bookshelf above a detailed work index."],
  ["copper-wave","Copper Wave","3D","#101011","#fff5ea","#ff9655","A full-width animated copper surface, centered typography and numbered work."],
  ["violet-drift","Violet Drift","3D","#0d0a19","#f6f4ff","#c9b3ff","A kinetic violet sculpture and a staggered gallery of projects."],
  ["folio-carousel","Folio Carousel","3D","#faf3e6","#211a14","#a63316","Your repositories orbit a print-inspired project directory."],
  ["terrain-lab","Terrain Lab","3D","#071916","#f3fff8","#89ffd5","A moving 3D relief of your last 105 days of contributions."],
  ["silk-helix","Silk Helix","3D","#11111a","#fffaf2","#ff9863","A twisting column of luminous copper and violet filaments."],
  ["glass-atlas","Glass Atlas","3D","#eaf2fc","#102143","#1648af","A rotating blue wireframe globe and a numbered index of projects."],
  ["jade-vault","Jade Vault","3D","#06221c","#edfff0","#b2ff84","Translucent jade tiles suspended over a luminous grid."],
  ["opal-torus","Opal Torus","3D","#100f1c","#faf6ff","#d4a6ff","An iridescent coil in motion above a clean project index."],
  ["paper-arc","Paper Arc","3D","#f6f1e7","#282221","#af3f26","An unfolding fan of letterpress prints and a book-style project list."],
  ["polar-signal","Polar Signal","3D","#071c22","#f0fafa","#7de4bd","A sculpted model of your last 84 days of GitHub contributions."],
  [
    "liquid-chrome",
    "Liquid Chrome",
    "3D",
    "#101014",
    "#f9f9ff",
    "#c2acff",
    "A floating stack of polished titanium rings with violet reflections.",
  ],
  [
    "alpine-press",
    "Alpine Press",
    "Editorial",
    "#fff9ec",
    "#2a332e",
    "#995128",
    "A cut-paper landscape and a journal of selected work.",
  ],
  [
    "prism-index",
    "Prism Index",
    "3D",
    "#e8efff",
    "#11245d",
    "#244ae9",
    "A rotating cobalt glass cube and a numbered project index.",
  ],
  [
    "night-shift",
    "Night Shift",
    "Technical",
    "#090d1c",
    "#f5ecff",
    "#ff99ba",
    "A generative dusk skyline with a window for each active day.",
  ],
  [
    "type-foundry",
    "Type Foundry",
    "Creative",
    "#ff5e35",
    "#1c1714",
    "#321909",
    "An oversized personal monogram with print registration marks.",
  ],
  [
    "release-vault",
    "Release Vault",
    "Product",
    "#151815",
    "#f6f8e9",
    "#cafa68",
    "A deck of repository covers, each printed with your project data.",
  ],
  [
    "tidal-form",
    "Tidal Form",
    "3D",
    "#021c23",
    "#e4fff4",
    "#79fdda",
    "A flowing topographic mesh and a floating project grid.",
  ],
  [
    "field-notes",
    "Field Notes",
    "Recruiter",
    "#f7f4ea",
    "#252820",
    "#4e652c",
    "A botanical print with a clean résumé and a compact project list.",
  ],
];
export const editions: PortfolioSkinMeta[] = catalog.map(
  ([slug, name, style, bgHex, fgHex, accentHex, description]) => ({
    slug,
    name,
    style,
    bgHex,
    fgHex,
    accentHex,
    description,
    kind: "portfolio",
    tier: "free",
    tags: ["Motion", style],
    animated: true,
    likes: 0,
    saves: 0,
    author: {
      name: "GitFaces",
      handle: "gitfaces",
      url: "https://github.com/priyanshubishtme/git-faces",
    },
  }),
);
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
const shared = `
:root{--mute:color-mix(in srgb,var(--fg) 74%,var(--bg));--line:color-mix(in srgb,var(--fg) 20%,var(--bg))}
.wrap{padding-top:30px;max-width:1140px}
header{margin-bottom:42px}
header span:first-child:before{content:"";display:inline-block;background:var(--accent);width:10px;height:10px;border-radius:100%;margin-right:10px}
h1{font-size:clamp(40px,6vw,72px);letter-spacing:-.065em;line-height:1.02;text-wrap:balance}
.lead{font-size:17px;line-height:1.55}
main{display:flow-root}
section,footer{clear:both}
.stats{margin-block:34px}
.art{width:46%;aspect-ratio:1;float:right;position:relative;margin:-28px 0 32px 5%;display:grid;place-items:center;overflow:hidden;isolation:isolate;pointer-events:none}
.art>*{grid-area:1/1}
.art svg{width:100%;height:auto}
.repo-card:hover{transform:translateY(-4px)}
.repo-card{transition:.25s}
.cta{border-radius:80px}
@media(max-width:680px){
.art{float:none;width:min(86%,320px);margin:-20px auto 20px}
header{margin-bottom:30px}.wrap{padding-inline:18px}
}
@keyframes breathe{to{translate:0 -4%;rotate:4deg}}
@keyframes spin{to{rotate:360deg}}
`;
const list = `
.grid{grid-template-columns:1fr;gap:0;counter-reset:item}
.repo-card{border-width:1px 0 0;padding:20px 0;display:grid;grid-template-columns:42px 1fr}
.repo-card:before{counter-increment:item;content:counter(item,decimal-leading-zero);grid-row:span 3;font:13px monospace;color:var(--accent)}
.repo-card p,.repo-meta{grid-column:2}
`;
const special: Record<string, string> = {
  ...sculptureStyles,
  "silk-helix":`
  body{background:radial-gradient(circle at 75% 260px,#5b27515e,transparent 420px),var(--bg)}
  .art{perspective:880px}
  .art b{width:60%;height:80%;transform-style:preserve-3d;transform:rotateZ(26deg) rotateY(12deg);animation:helix 18s linear infinite}
  @keyframes helix{to{transform:rotateZ(26deg) rotateY(372deg)}}
  .art i{position:absolute;top:var(--y);width:100%;height:5%;border-radius:100%;background:linear-gradient(90deg,#ffa468,#ffccad 12%,#e95337 30%,#692654 55%,#b78af3 90%,#cbf4ff);transform:rotateY(var(--turn));box-shadow:inset 0 2px 3px #fff5,0 5px 8px #16091e50}
  .repo-card{background:#ffffff06;border-radius:18px}.stat-num{color:var(--accent)}`,
  "glass-atlas":list+`
  h1{font:normal clamp(42px,6vw,78px)/1 Georgia,serif;letter-spacing:-.05em}
  .art{background:radial-gradient(closest-side,#698fff60,transparent)}
  .art b{width:76%;aspect-ratio:1;transform-style:preserve-3d;transform:rotateZ(-25deg) rotateX(16deg);animation:atlas 28s linear infinite}
  @keyframes atlas{to{transform:rotateZ(-25deg) rotateX(16deg) rotateY(360deg)}}
  .art i{position:absolute;inset:0;border-radius:50%;border:1.5px solid #1648afa0;transform:rotateY(var(--longitude));background:linear-gradient(140deg,#ffffff13,#00198714)}
  .art i:nth-child(3n):after{content:"";background:#fc4b21;position:absolute;left:48%;top:0;width:10px;height:10px;border-radius:50%;transform-origin:50% 0}
  .art i:nth-child(even){transform:rotateX(var(--longitude))}.cta{background:var(--accent)}`,
  "jade-vault":`
  .art{perspective:900px;background:radial-gradient(closest-side,#05b78b3d,transparent)}
  .art b{width:52%;aspect-ratio:1;transform-style:preserve-3d;transform:rotateX(57deg) rotateZ(42deg)}
  .art i{position:absolute;inset:0;border-radius:16%;background:linear-gradient(130deg,#d9ff8e72,#0bce9266 55%,#005f4999);border:2px solid #c6ffe5;box-shadow:inset 0 0 23px #4fffc29e,4px 5px #008772;transform:translateZ(var(--depth));animation:layers 4s ease-in-out alternate infinite}
  .art i:after{content:"";position:absolute;inset:10%;border-radius:50%;border:1px solid white}
  @keyframes layers{to{transform:translateZ(var(--depth)) rotateZ(var(--twist))}}
  .stat-num{color:var(--accent)}.repo-card{border-radius:0;border-width:1px 0 0}.cta{background:var(--accent)}`,

  "opal-torus":list+`
  body{background:radial-gradient(ellipse at 80% 350px,#59309a50,transparent 470px),var(--bg)}
  .art{perspective:850px;background:radial-gradient(closest-side,#6935a8a1,transparent)}
  .art b{position:relative;width:87%;aspect-ratio:1;transform-style:preserve-3d;transform:rotateZ(-35deg) rotateX(44deg);animation:orbitRing 24s linear infinite}
  .art i{position:absolute;inset:32%;border:4px solid hsl(var(--tone) 95% 78%);border-radius:50%;box-shadow:0 0 7px #fff8,inset 0 0 8px #a2ddffad;transform:rotateZ(var(--angle)) translateX(83%) rotateY(68deg) rotateX(22deg)}
  @keyframes orbitRing{to{transform:rotateZ(-35deg) rotateX(44deg) rotateZ(360deg)}}
  .cta{background:var(--accent)}.stat-num{color:var(--accent)}`,
  "paper-arc":list+`
  h1{font:normal clamp(40px,6vw,76px)/1 Georgia,serif;letter-spacing:-.055em}
  .art{perspective:800px}.art b{position:relative;width:43%;aspect-ratio:.7;transform-style:preserve-3d;transform:rotateX(22deg) rotateZ(-18deg);animation:breathe 5s ease-in-out alternate infinite}
  .art i{position:absolute;inset:0;transform-origin:50% 80%;transform:translateZ(calc(var(--i)*4px)) rotateZ(calc(var(--i)*8deg));background:linear-gradient(135deg,#fff2,transparent 60%),var(--c);border:1px solid #fff8;box-shadow:-5px 6px 13px #2609053b;border-radius:4px;animation:spreadPrint 5s ease-in-out infinite alternate}
  .art i:after{content:"";position:absolute;inset:9%;background:repeating-radial-gradient(circle at 50% 100%,#fff9 0 1px,transparent 2px 10px)}
  @keyframes spreadPrint{to{transform:translateZ(calc(var(--i)*4px)) rotateZ(calc(var(--i)*3deg))}}
  .cta{border-radius:2px;background:var(--accent)}`,
  "polar-signal":`
  .art{perspective:950px;background:radial-gradient(closest-side,#099b8745,transparent)}
  .art b{width:64%;aspect-ratio:12/7;display:grid;grid-template-columns:repeat(12,1fr);grid-auto-rows:1fr;transform-style:preserve-3d;transform:rotateX(56deg) rotateZ(-37deg);animation:turnGrid 8s ease-in-out alternate infinite}
  .art i{display:block;position:relative;transform-style:preserve-3d;background:var(--accent);margin:7%;transform:translateZ(var(--h));box-shadow:0 0 8px #90ffdf55}
  .art i:before,.art i:after{content:"";position:absolute;inset:100% 0 auto;height:var(--h);background:linear-gradient(#37ae94,#054950);transform-origin:top;transform:rotateX(-90deg)}
  .art i:after{inset:0 100% 0 auto;width:var(--h);height:auto;transform-origin:right;transform:rotateY(-90deg);background:linear-gradient(90deg,#052631,#127363)}
  .art small{align-self:end;font:11px monospace;color:var(--accent)}
  @keyframes turnGrid{to{transform:rotateX(58deg) rotateZ(-7deg)}}
  .repo-card{background:#ffffff06;border-radius:16px}.stat-num{color:var(--accent)}`,

  "liquid-chrome": `
body{background:radial-gradient(ellipse at 80% 310px,#42307166,transparent 510px),var(--bg)}
.art{background:radial-gradient(closest-side,#9f8aff55,transparent)}
.art i{width:74%;height:34%;border-radius:100%;background:linear-gradient(106deg,#171432 3%,#fdfcff 12%,#8885a2 21%,#171322 36%,#baa2ff 46%,#fcfaff 49%,#26212e 62%,#8285ad 76%,#fff 91%,#433e6c);box-shadow:inset 0 4px 5px white,inset 0 -11px 11px #241440,inset 0 -18px 6px #dccdff,0 13px 15px #090216aa;transform:rotate(-28deg) translateY(calc(var(--i)*34%)) scale(var(--s));animation:breathe 3s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.32s)}
.art i:after{content:"";position:absolute;inset:9% 9% 33%;background:linear-gradient(118deg,#070710,#564879,#14121b 52%,#a597ee);border-radius:100%;box-shadow:0 3px 3px white,inset 0 -10px 14px #d2ceff}
.repo-card{background:#ffffff06;border-radius:18px}`,
  "alpine-press":
    list +
    `h1,.stat-num{font-family:Georgia,serif;font-weight:400;letter-spacing:-.048em}h1{font-style:italic}.art{clip-path:inset(4% 6% round 50% 50% 1% 1%)}.art circle{animation:breathe 6s ease-in-out infinite alternate}.cta{background:var(--accent)}`,
  "prism-index":
    list +
    `
body{background-image:linear-gradient(#3355ff0c 1px,transparent 1px),linear-gradient(90deg,#3355ff0c 1px,transparent 1px);background-size:38px 38px}
.art{perspective:920px}
.art b{width:47%;aspect-ratio:1;transform-style:preserve-3d;transform:rotateX(-22deg) rotateY(35deg);animation:rotateCube 22s linear infinite}
@keyframes rotateCube{to{transform:rotateX(-22deg) rotateY(395deg)}}
.art i{position:absolute;inset:0;background:linear-gradient(145deg,#fff9,#5c98ff99,#0d2df9ed 76%,#869eff);box-shadow:inset 0 0 26px #1435ff;border:2px solid #fff;transform:rotateY(var(--y)) rotateX(var(--x)) translateX(50%) rotateY(90deg)}
.art i:before{content:"";position:absolute;inset:14%;border:1px solid white;border-radius:50%}
.art:after{content:"";width:65%;height:9%;position:absolute;bottom:6%;background:#204aff66;filter:blur(17px);border-radius:100%}
.cta,.stat-num{background:var(--accent);color:white;padding:12px 20px;border-radius:0}`,
  "night-shift": `.art{border-radius:22px}.art .lights{animation:twinkle 3s infinite alternate}@keyframes twinkle{to{opacity:.48}}.repo-card{background:linear-gradient(145deg,#242140,#111225);border-radius:12px}.stat-num{color:var(--accent)}`,
  "type-foundry": `h1{font-weight:900;text-transform:uppercase;font-size:clamp(38px,5.8vw,75px)}.art{background:linear-gradient(currentColor,currentColor) center/100% 1px no-repeat,linear-gradient(currentColor,currentColor) center/1px 100% no-repeat}.art svg{animation:spin 42s linear infinite}.repo-card,.stats{border:2px solid;border-radius:0;padding:22px}.repo-card:hover{background:var(--fg);color:var(--bg);--mute:var(--bg)}`,
  "release-vault": `.art b{width:59%;aspect-ratio: .82;transform:translateX(calc(var(--i)*23%)) rotate(calc(var(--i)*14deg));border-radius:6%;background:var(--paper);color:#101210;box-shadow:0 8px 22px #0005;padding:6%;font:bold clamp(20px,3vw,36px)/1 system-ui;letter-spacing:-.05em;display:flex;flex-direction:column;justify-content:space-between;animation:breathe 4s infinite alternate ease-in-out;animation-delay:calc(-1s * var(--i))}
.art small{font:12px monospace;letter-spacing:0}.art b:after{content:"";height:33%;background:repeating-linear-gradient(112deg,currentColor 0 5px,transparent 6px 12px)}
.cta{background:var(--accent)}.repo-card{border-radius:22px}.repo-card:first-child{grid-column:1/-1;background:#303727}`,
  "tidal-form": `.art svg{animation:breathe 5s infinite alternate ease-in-out}.art{background:radial-gradient(closest-side,#17c3a939,transparent)}.stat-num{font-family:monospace;color:var(--accent)}.repo-card{border-radius:0;border-width:1px 0;background:#fff1}.cta{border:1px solid var(--accent);background:none;color:var(--accent)}`,
  "field-notes":
    list +
    `.art{background:#e4e6cf;border:10px solid #fff;outline:1px solid var(--line);transform:rotate(2deg);width:38%;margin:0 4% 34px 8%}.art svg{animation:breathe 7s infinite alternate ease-in-out}h1{font:normal clamp(40px,6vw,74px)/1 Georgia,serif;letter-spacing:-.06em}.wrap{max-width:990px}.cta{border-radius:3px;background:var(--accent)}`,
};
export const editionStyles = new Map(
  catalog.map(([slug]) => [slug, shared + special[slug]]),
);

function artwork(slug: string, p: ProfileData) {
  const svg = (content: string) =>
    `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  switch (slug) {
    case "silk-helix":return "<b>"+repeat(40,i=>`<i style="--turn:${i*7}deg;--y:${i*2.43}%"></i>`)+"</b>"
    case "glass-atlas":return "<b>"+repeat(36,i=>`<i style="--longitude:${i*5}deg"></i>`)+"</b>"
    case "jade-vault":return "<b>"+repeat(6,i=>`<i style="--depth:${(i-2.5)*32}px;--twist:${(i-2.5)*13}deg"></i>`)+"</b>"
    case "opal-torus":
      return "<b>"+repeat(72,i=>`<i style="--angle:${i*5}deg;--tone:${211+Math.round(65*(1+Math.cos(i*Math.PI/36)))}"></i>`)+"</b>"
    case "paper-arc":
      return "<b>"+["#301f39","#49315b","#755076","#aa535b","#bb4140","#de362e","#f35624","#fc8527","#ffad45","#f43f1d","#ce3016"].map((c,i)=>`<i style="--i:${i-5};--c:${c}"></i>`).join("")+"</b>"
    case "polar-signal":{
      const days=p.contributions.days.slice(-84)
      const peak=Math.max(1,...days.map(d=>d.count))
      return "<b>"+days.map((d,i)=>`<i style="grid-column:${1+Math.floor(i/7)};grid-row:${1+i%7};--h:${Math.round(5+Math.sqrt(d.count/peak)*105)}px"></i>`).join("")+"</b><small>84 DAYS / "+days.reduce((n,d)=>n+d.count,0)+" CONTRIBUTIONS</small>"
    }
    case "liquid-chrome":
      return repeat(
        6,
        (i) =>
          `<i style="--i:${i - 2.5};--s:${1 - 0.048 * (i - 2.5) ** 2}"></i>`,
      );
    case "alpine-press":
      return svg(
        `<path fill="#ffdab0" d="M0 0H400V400H0Z"/><circle cx="244" cy="131" r="67" fill="#fa602f"/>` +
          ["#e4985f", "#cd6740", "#8b4732", "#415446", "#233d34", "#132d25"]
            .map(
              (c, j) =>
                `<path fill="${c}" d="M0 400 ${repeat(51, (i) => `L${i * 8} ${148 + j * 35 + Math.sin(i / 9 + j * 3) * 38 + Math.cos(i * 0.28 + j) * 14 + Math.sin(i * 36 + j) * 5}`)} L400 400Z"/>`,
            )
            .join("") +
          repeat(
            26,
            (i) =>
              `<path d="M${i * 16} 400l12 -${35 + 32 * Math.sin(i * 9)} 8 65" fill="#0c241d"/>`,
          ),
      );
    case "prism-index":
      return (
        "<b>" +
        [
          [0, 0],
          [90, 0],
          [180, 0],
          [270, 0],
          [90, 90],
          [90, -90],
        ]
          .map(
            ([y, x], i) =>
              `<i style="--y:${y}deg;--x:${x}deg;${i > 3 ? "transform:rotateZ(" + x + "deg) translateX(50%) rotateY(90deg)" : ""}"></i>`,
          )
          .join("") +
        "</b>"
      );
    case "night-shift": {
      const days = p.contributions.days.slice(-144);
      return svg(
        `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#33317c"/><stop offset=".52" stop-color="#ff7791"/><stop offset="1" stop-color="#ffb763"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H400V400H0Z"/><circle cx="275" cy="123" r="66" fill="#ffdfac"/>${repeat(48, (i) => `<circle cx="${(i * 137) % 400}" cy="${(i * 151) % 137}" r="1" fill="#fff"/>`)}${repeat(22, (i) => `<rect x="${i * 19}" y="${125 + ((i * 71) % 110)}" width="21" height="280" fill="#633666"/>`)}${repeat(8, (i) => `<rect x="${i * 50}" y="${170 + ((i * 53) % 105)}" width="48" height="260" fill="#151632"/>`)}<g class="lights">${days.map((d, i) => `<rect x="${6 + (i % 24) * 16}" y="${282 + Math.floor(i / 24) * 19}" width="6" height="9" fill="${d.count ? "#ffc595" : "#32305a"}"/>`).join("")}</g>`,
      );
    }
    case "type-foundry":
      return svg(
        `<circle cx="200" cy="200" r="191" fill="none" stroke="currentColor" stroke-width="12" stroke-dasharray="2 8"/><circle cx="200" cy="200" r="166" fill="currentColor"/><text x="200" y="284" fill="var(--bg)" font-size="240" font-weight="900" text-anchor="middle">${escapeXml(p.login[0]?.toUpperCase() || "G")}</text>`,
      );
    case "release-vault":
      return ["#ab9afa", "#fb8354", "#cafa68"]
        .map((paper, i) => {
          const r = p.repos[2 - i];
          return `<b style="--i:${[-1, 1, 0][i]};--paper:${paper}"><small>0${3 - i} / ${escapeXml(r?.language || "CODE")}</small>${escapeXml(truncate(r?.name || p.login, 21))}</b>`;
        })
        .join("");
    case "tidal-form":
      return svg(
        repeat(
          56,
          (i) =>
            `<path d="M 4 ${90 + i * 4} C 125 ${400 - i * 5} 220 ${-120 + i * 9} 396 ${175 + i * 2}" fill="none" stroke="var(--accent)" stroke-opacity="${0.3 + i * 0.012}" stroke-width="1.4"/>`,
        ),
      );
    case "field-notes":
      return svg(
        `<circle cx="260" cy="120" r="86" fill="#eea45f"/><path d="M130 397Q220 245 219 54" fill="none" stroke="#344d29" stroke-width="4"/>` +
          repeat(
            16,
            (i) =>
              `<path transform="translate(${145 + 74 * Math.sin(i / 10)} ${355 - i * 19}) scale(${(i % 2 ? 1 : -1) * (1 - i * 0.027)} ${1 - i * 0.02})" d="M0 0Q80 0 127 -110Q20 -96 0 0" fill="${i % 3 ? "#405837" : "#728357"}" stroke="#e4e6cf"/>`,
          ),
      );
    default:
      return "";
  }
}
export function editionArt(slug: string, profile: ProfileData) {
  const art = sculpture(slug,profile)||artwork(slug, profile);
  return art ? `<div class="art" aria-hidden="true">${art}</div>` : "";
}
