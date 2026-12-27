import type {AccentId,PaletteId,ProfileData,ReadmeSkinMeta} from "./types.ts";
import {studies,sculpture} from "./kinetic-art.ts";
import {escapeXml,truncate} from "./utils.ts";
import {resolveTheme} from "./palettes.ts";

const tones:PaletteId[]=["dark","jewel","terminal","light","warm"];
const accents:AccentId[]=["cyan","purple","green","red","copper"];
const metrics=["cadence","reach","overview","heatmap","ring","stats","streak","languages","rhythm","spotlight","trophies","pulse","snake","pin"];
export const prints:ReadmeSkinMeta[]=studies.flatMap((art,i)=>["Folio","Monitor"].map((format,j)=>{
  const name=art+" "+format;
  return {
    name,slug:name.toLowerCase().replace(" ","-"),kind:"readme" as const,tier:"free" as const,
    description:j?art+" in motion with a public activity ledger and project table.":art+" print with a personal introduction, selected work and language highlights.",
    tags:[format,"Animated",j?"Technical":"Creative"],animated:true,saves:0,featuredScore:125-i-j,
    palettes:tones,previewTheme:tones[j?i%3:3+i%2]
  };
}));
export function printRecipe(slug:string){
  const i=prints.findIndex(p=>p.slug===slug);
  if(i<0)return;
  const a=metrics[i%metrics.length],b=metrics[(i+3+Math.floor(i/14))%metrics.length];
  return {
    type:(["index","signal","spectrum","city"] as const)[i%4],
    accent:accents[i%5],
    layout:(["list","table","cards","table"] as const)[i%4],
    sections:[
      ["hero","about","repos",a,"insight",b],
      ["hero",a,"insight","repos",b],
      ["hero","about",a,"repos",b,"insight"],
      ["hero","insight","repos",a,b]
    ][i%4]
  };
}
export function printArt(slug:string,p:ProfileData,palette:PaletteId,accent:AccentId){
  const i=prints.findIndex(t=>t.slug===slug);
  if(i<0)return;
  const monitor=i%2===1;
  const {ink,inkSoft,bg,surface,border,accent:color}=resolveTheme(palette,accent);
  const art=Math.floor(i/2);
  const x=monitor?326:42;
  const name=truncate(p.name||p.login,26);
  const text=(left:number,y:number,size:number,value:string,fill=ink,face="monospace")=>
    `<text x="${left}" y="${y}" fill="${fill}" font-family="${face}" font-size="${size}">${escapeXml(value)}</text>`;
  const stats=[
    ["REPOS",p.publicRepos],["STARS",p.totalStars],["ACTIVE DAYS",p.contributions.activeDays],
    ["BEST STREAK",p.contributions.bestStreak],["FOLLOWERS",p.followers],["CONTRIBUTIONS",p.contributions.total]
  ];
  const values=[stats[art%6],stats[(art+1+art%3)%6],stats[(art+4+art%2)%6]];
  const labels=monitor?values.map(([label,value],k)=>text(x+k*155,204,24,String(value))+text(x+k*155,229,11,String(label),inkSoft)).join(""):
    text(x,192,16,truncate((art%3===1?p.repos[0]?.name:art%3===2?p.location:p.bio)||p.location||"@"+p.login,44),inkSoft,"sans-serif")+
    text(x,246,13,truncate(p.languages.map(l=>l.name).slice(0,4).join("  /  ")||p.login,48),ink);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="290" viewBox="0 0 820 290" role="img" aria-label="${escapeXml(p.name)} · ${prints[i].name}">
    <rect width="820" height="290" rx="16" fill="${bg}"/>
    <rect x="${monitor?12:520}" y="12" width="288" height="266" rx="${monitor?12:133}" fill="${surface}" stroke="${border}"/>
    <g transform="translate(${monitor?156:664} 145) scale(.88)"><g>
      <animateTransform attributeName="transform" type="rotate" values="-5;6;-5" dur="${7+art%5}s" repeatCount="indefinite"/>
      ${sculpture(art,monitor?1:0,ink,color,bg)}
    </g></g>
    <path d="M${x} 76h450" stroke="${border}"/>
    <circle cx="${x+5}" cy="49" r="5" fill="${color}"/>${text(x+20,54,14,"@"+p.login,inkSoft)}
    ${text(x,148,Math.min(55,Math.floor(680/name.length)),name,ink,art%3===2?"monospace":monitor?"sans-serif":"Georgia,serif")}
    ${labels}</svg>`;
}
