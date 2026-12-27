import {exhibitionStyles} from "./exhibitions.ts";
import {motionStyles} from "./motion-collection.ts";
import {editionStyles} from "./editions.ts";
import {artStyles} from "./motion-themes.ts";
// Shared by the preview frame, downloadable site and public profile.
const themes = new Map([
 ...editionStyles,
 ...artStyles,
  [
    "kinetic-editorial",
    `
 h1{font-size:clamp(42px,7vw,85px);letter-spacing:-.065em;line-height:.98;font-weight:560;animation:arrive .65s both}
 @keyframes arrive{from{opacity:0;transform:translateY(18px)}}
 .stat-num{color:var(--accent)}
 .repo-card{border-width:1px 0 0;padding-inline:0}
 `,
  ],
  [
    "one-page-resume",
    `
 .wrap{max-width:840px;padding-top:26px}
 header{margin-bottom:26px;border-bottom:3px solid var(--accent)}
 h1{font-size:36px;max-width:100%}
 .lead{max-width:none;font-size:16px}
 .stats{margin:26px 0}
 .grid{display:block}
 .repo-card{border-width:1px 0 0;padding:18px 0}
 @media print{.cta{display:none}.repo-card{break-inside:avoid}}
 `,
  ],
  [
    "terminal-os",
    `
 body{font-family:Consolas,monospace}
 h1{font-size:clamp(30px,5vw,51px)}
 h1:before,.repo-head:before{content:"> ";color:var(--accent)}
 h1:after{content:"_";color:var(--accent);animation:blink 1s steps(2) infinite}
 @keyframes blink{50%{opacity:0}}
 .grid{display:flex;flex-direction:column}
 .repo-head{justify-content:flex-start}
 .repo-card,.stats{border:1px dashed var(--accent);padding:18px}
 .cta{background:var(--accent)}
 `,
  ],
  [
    "poster-self",
    `
 header{border-bottom:8px solid}
 h1{font-family:Impact,"Arial Black",sans-serif;letter-spacing:-.045em;font-size:clamp(50px,10vw,130px);line-height:.92;text-transform:uppercase}
 .cta,.stats{background:var(--accent);color:var(--bg)}
 .stats{padding:26px}.stats .mute{color:inherit}
 .repo-card{border:2px solid;border-radius:0}
 `,
  ],
  [
    "the-room",
    `
 body{background:radial-gradient(ellipse at top right,color-mix(in srgb,var(--accent) 24%,transparent),transparent 52%),var(--bg)}
 .grid{perspective:1200px;gap:24px}
 .repo-card,.stats{background:var(--bg);border-radius:18px;padding:24px;box-shadow:0 6px var(--line),0 24px 40px #12111820;transform:rotateX(6deg);transition:transform .25s}
 .repo-card:hover{transform:translateY(-6px) rotateX(0)}
 .cta{border-radius:50px}
 `,
  ],
  [
    "collector-card",
    `
 .wrap{max-width:760px;padding:30px;margin:32px auto;border-radius:28px;background:linear-gradient(var(--bg),var(--bg)) padding-box,linear-gradient(120deg,var(--accent),#ebbdf4,#7fcff0,var(--accent)) border-box;border:6px solid transparent}
 main{text-align:center}h1,.lead{margin-inline:auto}
 .repo-card{border-radius:16px;text-align:left}.stat-num{color:var(--accent)}
 `,
  ],
  [
    "material-journal",
    `
 .wrap{max-width:780px}
 h1,.lead,.repo-head{font-family:Georgia,serif;font-weight:400}
 .lead{font-size:22px}.grid{display:block}
 .repo-card{border:0;border-left:3px solid var(--line);margin:22px 0}
 .repo-head{font-size:23px}
 `,
  ],
  [
    "immersive-engineer",
    `
 body{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:66px 66px}
 h1{letter-spacing:-.06em;font-size:clamp(40px,7vw,80px)}
 .stats,.repo-card,.lead{background:var(--bg)}
 .stats{padding:22px;border:1px solid var(--line)}
 .repo-card{border-top:3px solid var(--accent)}
 .stat-num{font-family:monospace;color:var(--accent)}
 `,
  ],
]);
export function portfolioStyles(slug: string) {
  return themes.get(slug) ?? (exhibitionStyles(slug)||motionStyles(slug));
}
