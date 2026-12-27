import type {PortfolioSkinMeta} from "./types.ts";
import {sculpture,studies} from "./kinetic-art.ts";

const formats = [
  ["Atelier","Editorial","Oversized serif headlines, a framed print and a numbered work index."],
  ["Observatory","3D","A floating sculpture, atmospheric light and a panoramic first project."],
  ["Terminal","Technical","A gridded console with an activity strip and compact repository rows."],
  ["Exhibit","Creative","A centered kinetic emblem, poster type and a two-column gallery."],
  ["Studio","Product","A glass plinth with layered project cards and rounded typography."],
  ["Journal","Recruiter","A compact illustrated masthead with a résumé-style list of projects."]
] as const;
const palettes=[
  ["#f6f0e3","#271d17","#a03918","#14635b","#763851"],
  ["#090b16","#f2f4ff","#85dfff","#cb98ff","#ffac84"],
  ["#071917","#d1fff0","#64f4a2","#ffd774","#65dbff"],
  ["#faf7f1","#111117","#2735c1","#bb2941","#176442"],
  ["#121021","#f8f6ff","#ff91c9","#8be5d6","#b6a4ff"],
  ["#edf3f7","#112135","#255985","#9a3834","#4f428c"],
];
const models=[0,7,9,3,5,1,10,6,4,8,12];
const designs=models.flatMap((model,k)=>formats.map((_,j)=>{
  const format=(j+k)%formats.length;
  const [label,style,description]=formats[format];
  const [bgHex,fgHex,...colors]=palettes[format];
  const name=studies[model]+" "+label;
  const skin:PortfolioSkinMeta={
    slug:name.toLowerCase().replace(" ","-"), name,description,style,
    bgHex,fgHex,accentHex:colors[(k+Math.floor(k/6))%3],animated:true,tier:"free",kind:"portfolio",
    tags:["Motion",style,studies[model],label],likes:0,saves:0,
    author:{name:"GitFaces",handle:"gitfaces",url:"https://github.com/priyanshubishtme/git-faces"}
  };
  return {skin,model,format};
}));
export const motionCollection=Array.from({length:designs.length},(_,i)=>designs[i%models.length*formats.length+Math.floor(i/models.length)].skin);
const lookup=new Map(designs.map(d=>[d.skin.slug,d]));

export function motionArt(slug:string){
  const d=lookup.get(slug);
  if(!d)return "";
  const {format,model}=d;
  const art=sculpture(model,format,"var(--fg)","var(--accent)","var(--bg)");
  return `<div class="exhibit" aria-hidden="true">
    <svg viewBox="-158 -158 316 316" xmlns="http://www.w3.org/2000/svg">
      ${art}
    </svg></div>`;
}

const compositions=[
  `.exhibit{float:right;width:41%;border:1px solid var(--line);padding:2%;margin:0 0 28px 6%;background:linear-gradient(35deg,var(--wash),transparent)}
   h1{font:normal clamp(37px,5.6vw,72px)/1 Georgia,serif;letter-spacing:-.055em}
   .grid:not(.custom){grid-template-columns:1fr;gap:0}
   .grid:not(.custom) .repo-card{border-width:0 0 1px;border-radius:0;padding-inline:0}
   .stat-num,.repo-head strong{font:italic 28px Georgia,serif}`,
  `body{background:radial-gradient(ellipse at 75% 240px,var(--wash),transparent 510px),var(--bg)}
   .exhibit{float:right;width:47%;margin:0 0 32px 4%;border-radius:50%;box-shadow:0 0 120px var(--wash) inset}
   h1{font-weight:520;letter-spacing:-.06em}
   .cta{border-radius:40px;background:var(--accent)}
   .grid:not(.custom) .repo-card:first-child{grid-column:1/-1;background:linear-gradient(115deg,var(--wash),transparent);padding:clamp(20px,5vw,55px)}
   .grid:not(.custom) .repo-card:first-child strong{font-size:clamp(24px,4vw,48px)}`,
  `body{font-family:monospace;background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:20px 20px}
   .exhibit{float:left;width:36%;margin:0 5% 24px 0;background:var(--bg);border:1px solid var(--accent);border-radius:10px}
   @media(min-width:681px){main h1,main .lead{margin-left:41%;max-width:59%}main>.cta{clear:left}}
   h1{font:600 clamp(28px,4.2vw,48px)/1.1 monospace;max-width:none}
   .stat-num,h1:before{color:var(--accent)}h1:before{content:"> "}
   .stats{background:var(--bg);padding:20px;border:1px solid var(--line)}
   .grid:not(.custom){grid-template-columns:1fr;gap:8px}.repo-card{background:var(--bg)}
   @media(min-width:740px){.grid:not(.custom) .repo-card{display:grid;grid-template-columns:1fr 1.3fr .6fr;align-items:center;gap:24px}.grid:not(.custom) .repo-meta{margin:0}}`,
  `main{text-align:center}.exhibit{width:min(48%,255px);margin:-25px auto 22px}
   h1{font-size:clamp(36px,6.4vw,76px);text-transform:uppercase;letter-spacing:-.065em;line-height:.95}
   main h1,main .lead{margin-inline:auto}section:not(.stats){text-align:left}
   .grid:not(.custom){grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))}
   .grid:not(.custom) .repo-card{border:0;border-radius:0;background:var(--wash);padding:32px}
   .grid:not(.custom) .repo-card:nth-child(3n+1){border-top:5px solid var(--accent)}`,
  `.exhibit{width:43%;float:right;margin:0 0 28px 5%;background:linear-gradient(145deg,var(--wash),transparent);border-radius:44% 44% 18px 18px;box-shadow:0 1px 0 var(--accent);padding:3%}
   h1{font-size:clamp(32px,4.7vw,60px);font-weight:650;letter-spacing:-.05em}
   .cta{border-radius:15px}.stats{border:none;gap:10px;padding:0}
   .stats>div,.grid:not(.custom) .repo-card{padding:20px;border-radius:20px;background:linear-gradient(160deg,var(--wash),transparent);border:1px solid var(--line)}
   .stat-num{color:var(--accent)}`,
  `.wrap{max-width:840px}.exhibit{width:30%;float:right;margin:0 0 20px 5%;border-radius:50%;background:var(--wash)}
   h1{max-width:24ch;font:500 clamp(32px,4vw,52px)/1.08 Georgia,serif}
   .cta{background:transparent;color:var(--accent);border-bottom:2px solid;padding-inline:0}
   .grid:not(.custom){grid-template-columns:1fr;gap:0}
   .grid:not(.custom) .repo-card{padding:22px 0 22px 24px;border-width:0 0 0 1px;border-radius:0;position:relative}
   .grid:not(.custom) .repo-card:after{content:"";position:absolute;left:-5px;top:30px;border-radius:50%;width:10px;height:10px;background:var(--accent)}
   .repo-head strong{font:600 22px Georgia,serif}`
];

export function motionStyles(slug:string){
  const d=lookup.get(slug);
  if(!d)return "";
  const {model,format}=d;
  return `
  :root{--wash:color-mix(in srgb,var(--accent) 14%,transparent);--line:color-mix(in srgb,var(--fg) 19%,var(--bg));--mute:color-mix(in srgb,var(--fg) 73%,var(--bg))}
  main{display:flow-root}main section{clear:both}
  .exhibit{perspective:740px;transition:transform .65s ease}
  .exhibit svg{display:block;width:100%;animation:artMotion ${8+model%6}s ease-in-out infinite alternate}
  .exhibit:hover{transform:scale(1.045)}
  @keyframes artMotion{
    from{transform:rotateX(-9deg) rotateY(${-20+model}deg) rotate(-7deg)}
    to{transform:rotateX(12deg) rotateY(${24-model}deg) rotate(${model%2?18:8}deg) translateY(-2%)}
  }
  .grid{counter-reset:work}.grid .repo-card{counter-increment:work;transition:transform .28s,border-color .28s}
  .grid:not(.custom) .repo-card:before{content:counter(work,decimal-leading-zero);color:var(--accent);font:12px monospace}
  .repo-card:hover{transform:translateY(-4px);border-color:var(--accent)}
  ${compositions[format]}
  ${model%3===0?".repo-card .repo-meta{letter-spacing:.08em}.repo-head strong{font-weight:550}":model%3===1?".repo-head strong{font-family:Georgia,serif;font-size:23px}.repo-meta span:first-child{border-bottom:2px solid var(--accent)}":".repo-head strong{font-family:monospace}.repo-card .repo-meta span:first-child{padding:3px 8px;border-radius:20px;background:var(--wash)}"}
  ${model>=6?"header{border-bottom:0}header .mono:first-child{border-left:4px solid var(--accent);padding-left:12px}header .mute{border:1px solid var(--line);border-radius:24px;padding:5px 12px}":""}
  @media(max-width:680px){
    .wrap{padding:25px 18px 44px}header{margin-bottom:28px}
    .exhibit{float:none;width:min(72%,240px);margin:0 auto 25px}
    h1{max-width:100%;font-size:clamp(30px,8.2vw,46px)}.lead{font-size:16px}
    .stats>div{min-width:0;padding:8px}.stats .mono{font-size:10px}
  }
  @media(prefers-reduced-motion:reduce){.exhibit:hover,.repo-card:hover{transform:none}}`;
}
