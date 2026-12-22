import type { PortfolioSkinMeta } from "./types.ts";

const sets = [
  [
    "solar-studio",
    "Solar Studio",
    "A rising vermilion sun, striped horizon and an editorial project list.",
    "#fff2df",
    "#26211b",
    "#bc3c17",
  ],
  [
    "orbit-lab",
    "Orbit Lab",
    "A luminous orbital atlas with project cards on a midnight grid.",
    "#0a1020",
    "#e7f0ff",
    "#88baff",
  ],
  [
    "type-parade",
    "Type Parade",
    "Moving typography and bold blocks in violet and citron.",
    "#e6ddff",
    "#24173d",
    "#6e34c6",
  ],
  [
    "tidepool",
    "Tidepool",
    "An ocean print with soft rolling waves and framed case studies.",
    "#063f47",
    "#d5fff7",
    "#84efda",
  ],
  ["opal-stack","Opal Stack","Floating layers of violet glass with a spotlight for your lead project.","#090c1c","#f3f2ff","#acb6ff"],
  ["ink-garden","Ink Garden","A rotating paper sculpture with a numbered index of your work.","#f7f5eb","#16291c","#18664c"],
];
export const motionThemes: PortfolioSkinMeta[] = sets.map(
  ([slug, name, description, bgHex, fgHex, accentHex], i) => ({
    slug,
    name,
    description,
    kind: "portfolio",
    tier: "free",
    style: i === 1 || i===4 ? "3D" : "Creative",
    tags: ["Motion", "Creative"],
    animated: true,
    likes: 0,
    saves: 0,
    author: {
      name: "GitFaces",
      handle: "gitfaces",
      url: "https://github.com/priyanshubishtme/git-faces",
    },
    bgHex,
    fgHex,
    accentHex,
  }),
);

const shared = `
:root{--line:color-mix(in srgb,var(--fg) 19%,transparent);--mute:color-mix(in srgb,var(--fg) 77%,var(--bg))}
.wrap{max-width:1220px;padding-inline:6%}
main{isolation:isolate;position:relative}
main:before,main:after{content:"";position:absolute;z-index:-1;pointer-events:none}
h1{font-size:clamp(44px,6.2vw,84px);letter-spacing:-.065em;line-height:1;max-width:57%}
.lead{max-width:51%}
.repo-card{border-radius:16px;background:var(--bg);transition:transform .3s}
.repo-card:hover{transform:translateY(-6px)}
.stats{margin:72px 0;background:var(--bg)}
@keyframes float{to{transform:translateY(12px) rotate(-5deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:640px){
 main{padding-top:200px}main:before,main:after{top:0!important;right:calc(50% - 84px)!important;width:168px!important}
 h1,.lead{max-width:none}header{margin-bottom:28px}
}
`;
export const artStyles: [string, string][] = [
  ["opal-stack",shared+`
  body{background:radial-gradient(ellipse at 85% 8%,#37265e,transparent 34%),var(--bg)}
  main::before,main::after{top:50px;right:6%;width:29%;aspect-ratio:1;border-radius:19%;border:2px solid #bcf4ffb8;background:linear-gradient(135deg,#76ebff9c,#8069ff24 55%,#e896ff75);box-shadow:0 0 45px #9b65ff80,inset 0 0 45px #bdedff61;transform:perspective(780px) rotateX(56deg) rotateZ(35deg);animation:opalRise 5s ease-in-out alternate infinite}
  main::after{animation-delay:-2s;translate:0 45px;opacity:.68}
  @keyframes opalRise{to{transform:perspective(780px) translateY(-30px) rotateX(63deg) rotateZ(64deg)}}
  .grid:not(.custom) .repo-card:first-child{grid-column:1/-1;padding:32px;background:linear-gradient(130deg,#393254,#181631)}
  .repo-card{border:1px solid #bdbaff45}.cta{border-radius:40px}
  `],
  ["ink-garden",shared+`
  h1{font:italic 400 clamp(40px,6vw,90px)/.98 Georgia,serif}
  main:before,main:after{top:0;right:2%;width:34%;aspect-ratio:1;border-radius:50%;background:repeating-conic-gradient(#21654b 0deg 4deg,transparent 4deg 10deg);mask:radial-gradient(closest-side,transparent 16%,#000 17%);animation:spin 65s linear infinite}
  main:after{scale:.64;animation-direction:reverse;background:repeating-conic-gradient(#e87437 0deg 5deg,transparent 5deg 12deg)}
  .grid:not(.custom){display:block;counter-reset:folio}
  .grid:not(.custom) .repo-card{counter-increment:folio;border-width:1px 0 0;border-radius:0;padding:21px 0 21px 55px;position:relative}
  .grid:not(.custom) .repo-card:before{content:counter(folio,decimal-leading-zero);position:absolute;left:0;font:italic 23px Georgia;color:var(--accent)}
  .repo-head{font-size:22px}
  `],
  [
    "solar-studio",
    shared +
      `
 main:before{right:2%;top:4%;width:34%;max-width:375px;aspect-ratio:1;border-radius:50%;background:linear-gradient(#fe5217,#ffb947);animation:float 5s ease-in-out infinite alternate}
 main:after{right:2%;top:4%;width:34%;max-width:375px;aspect-ratio:1;background:repeating-linear-gradient(transparent 0 8px,var(--bg) 8px 15px);clip-path:inset(55% 0 0)}
 h1{font-family:Georgia,serif;font-weight:400}
 .grid{display:block}.repo-card{border-width:1px 0 0;border-radius:0;padding:24px 0}
 .repo-head{font-size:26px}
 `.replaceAll("top:4%", "top:16px"),
  ],
  [
    "orbit-lab",
    shared +
      `
 body{background-image:radial-gradient(#7697cb55 .8px,transparent 1px);background-size:28px 28px}
 main:before{right:3%;top:0;width:32%;aspect-ratio:1;background:radial-gradient(circle at 43% 39%,white 0,#5086ff 10%,#132552 26%,transparent 27%),repeating-radial-gradient(circle,#7295ff80 0 1px,transparent 2px 12%);border-radius:50%;box-shadow:0 0 65px #3777ec44;animation:spin 18s linear infinite}
 main:after{right:3%;top:0;width:32%;aspect-ratio:1;background:radial-gradient(circle at 50% 4%,#fee19b 2%,transparent 2.4%),radial-gradient(circle at 85% 57%,#aaefff 3%,transparent 3.4%);animation:spin 7s linear infinite}
 .repo-card{box-shadow:inset 0 0 48px #4774f42b}
 `,
  ],
  [
    "type-parade",
    shared +
      `
 h1{font-weight:900;text-transform:uppercase}
 main:before{top:0;right:3%;width:32%;aspect-ratio:1;background:repeating-conic-gradient(#6e34c6 0 10deg,transparent 10deg 20deg);border-radius:50%;animation:spin 34s linear infinite}
 main:after{content:"</>";top:0;right:3%;width:32%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#d6fc49 0 39%,transparent 40%);display:grid;place-items:center;font:bold clamp(24px,5vw,56px) monospace}
 .stats{padding:28px;background:#d6fc49;transform:rotate(-1deg)}.repo-card{box-shadow:5px 5px var(--fg);border:2px solid}
 .repo-head{font-size:20px}
 `,
  ],
  [
    "tidepool",
    shared +
      `
 h1{font-family:Georgia,serif;font-style:italic;font-weight:400}
 main:before,main:after{top:0;right:3%;width:34%;aspect-ratio:1;border-radius:46% 54% 73% 27%;background:repeating-radial-gradient(ellipse at 80% 120%,#77ebcb 0 3px,transparent 4px 12px);animation:float 5s alternate infinite ease-in-out}
 main:after{transform:rotate(105deg);opacity:.5;animation:spin 40s linear infinite}
 .stats,.repo-card{border:1px solid #7be3cb77;border-radius:32px;padding:32px}
 `,
  ],
];
