import type {ProfileData} from "./types.ts";
import type {ResolvedTheme} from "./palettes.ts";
import {escapeXml,truncate} from "./utils.ts";

export const panels={
 rover:["Rover patrol","A little rover travels through 84 days of contributions."],
 moth:["Pixel moth","A winged companion with this week and last week side by side."],
 skyline:["Activity skyline","An isometric skyline built from 24 weeks of contributions."],
 delta:["Weekly change","Compare consecutive seven-day totals and see the daily breakdown."],
 dispatch:["Project dispatch","Latest public pushes with repository names, dates and languages."],
 compare:["Project balance","Compare stars and forks for the same three projects."],
 calendar:["Monthly activity","Contribution totals by calendar month, including partial months."],
 current:["Profile signal","Public name, bio, location and follower count, refreshed on the server."],
} as const;
export type Panel=keyof typeof panels;
export const panelKeys=Object.keys(panels) as Panel[];
const seq=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const txt=(x:number,y:number,value:string|number,size:number,color:string,weight=500)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="system-ui,sans-serif">${escapeXml(String(value))}</text>`;
const rect=(x:number,y:number,w:number,h:number,c:string,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const total=(values:number[])=>values.reduce((sum,n)=>sum+n,0);
const move=(x:number,y:number,d:number)=>`<animateTransform type="translate" attributeName="transform" values="0 0;${x} ${y};0 0" dur="${d}s" repeatCount="indefinite"/>`;
const blink=`<animate attributeName="opacity" values="1;0.25;1" dur="3s" repeatCount="indefinite"/>`;

export function signalStrip(p:ProfileData,t:ResolvedTheme,y:number){
 const {ink,inkSoft,accent,bg,border}=t;
 const g=p.contributions;
 const days=g.days.slice(-30),max=Math.max(1,...days.map(d=>d.count));
 const values=[
  [String(p.totalStars),"Stars"],[String(p.publicRepos),"Public repos"],
  [String(g.total),"Contributions"],
  typeof g.commits==="number"?[String(g.commits),"Commit contributions"]:typeof g.publicCommits30==="number"?[String(g.publicCommits30),"Public commits · 30d"]:[String(g.activeDays),"Active days"]
 ];
 return `<g transform="translate(0 ${y})">`+rect(0,0,840,84,bg,8)+rect(19,2,802,1,border)+
 values.map(([v,k],i)=>txt([20,112,231,364][i],38,v,24,ink,700)+txt([20,112,231,364][i],62,k,13,inkSoft)).join("")+
 days.map((d,i)=>{const h=d.count?4+29*d.count/max:2;return rect(558+i*8.7,48-h,6,h,d.count?accent:border,1)}).join("")+
 txt(558,68,days.length?"Contributions · "+days.length+" days":"History unavailable",12,inkSoft)+"</g>";
}

export function livePanel(id:Panel,p:ProfileData,t:ResolvedTheme){
 const {ink:f,inkSoft:m,accent:a,bg:b,border:k,surface:s,add:g}=t;
 const days=p.contributions.days,counts=days.map(d=>d.count);
 const last=total(counts.slice(-7)),before=total(counts.slice(-14,-7));
 const week=counts.slice(-14),peak=Math.max(1,...week);
 let art="";
 switch(id){
  case "delta":{
   art=txt(26,114,String(last),44,a,750)+txt(26,141,"Latest 7 days",16,m)+txt(26,190,(last>before?"+":"")+(last-before)+" vs previous 7 days",17,f);
   art+=seq(7,i=>{
    const x=308+69*i,bar=(v:number,dx:number,c:string)=>rect(x+dx,186-100*v/peak,19,2+100*v/peak,c);
    return bar(week[i],0,m)+bar(week[i+7],22,a)+txt(x+2,211,days[days.length-7+i]?.date.slice(5)||"",12,m);
   })+txt(307,67,"Previous",14,m)+txt(395,67,"Latest",14,a);break;
  }
  case "moth":{
   const wing=["##.....","####...","##++##.",".####+#","..++##.",".####..",".##...."];
   art=seq(2,side=>`<g>${move(side?6:-6,-7,3)}${wing.map((row,j)=>seq(row.length,i=>row[i]==="."?"":rect(194+(side?1:-1)*(7-i)*18,75+j*18,17,17,row[i]==="+"?g:a,3))).join("")}</g>`)+
    rect(193,98,20,88,f,6)+rect(177,84,53,35,f,8)+`<g>${blink}${rect(186,94,8,11,b)}${rect(212,94,8,11,b)}</g>`+
    txt(392,105,truncate(p.name,23),27,f,750)+txt(392,145,last+" contributions in 7 days",21,a)+txt(392,184,before+" in the previous week",17,m);break;
  }
  case "rover":{
   const recent=counts.slice(-84),high=Math.max(...recent,1);
   art=recent.map((v,i)=>rect(27+i*9.2,198-v/high*73,7,5+v/high*73,v?a:k,1)).join("")+
    `<g>${move(684,0,14)}${rect(36,76,66,30,f,12)}${rect(51,59,34,23,g,6)}${rect(61,64,16,11,b)}
    <path d="M52 61l-11 -12" stroke="${f}" stroke-width="3"/><circle cx="41" cy="49" r="5" fill="${a}">${blink}</circle>
    ${seq(3,i=>`<circle cx="${47+i*22}" cy="108" r="9" fill="${b}" stroke="${f}" stroke-width="4"/>`)}</g>`+
    txt(27,227,total(recent)+" contributions over "+recent.length+" days",15,m);break;
  }
  case "skyline":{
   const values=counts.slice(-168);
   const byWeek=Array.from({length:24},(_,i)=>total(values.slice(7*i,7*i+7)));
   const max=Math.max(1,...byWeek);
   art=byWeek.map((v,i)=>{
    const x=33+i*32,y=197-v*107/max;
    return rect(x,y,21,205-y,v?a:k,0)+`<path d="M${x} ${y}l8 -7h21l-8 7Z" fill="${f}"/><path d="M${x+21} ${y}l8 -7V198l-8 7Z" fill="${m}"/>`+
     seq(Math.floor((196-y)/10),j=>rect(x+5,y+j*10+4,10,4,b,0));
   }).join("")+txt(29,232,"24 weeks · peak "+Math.max(...byWeek)+" contributions in a week",15,m)+`<g>${move(520,0,19)}<path d="M40 74l9 -4 8 4 10 -5" fill="none" stroke="${a}" stroke-width="3"/></g>`;break;
  }
  case "calendar":{
   const bins=new Map<string,number>();
   days.forEach(d=>{const key=d.date.slice(0,7);bins.set(key,(bins.get(key)||0)+d.count)});
   const max=Math.max(1,...bins.values());
   art=[...bins].slice(-12).map(([month,v],i)=>{
    const h=v*107/max,x=25+i*65;
    return rect(x,194-h,48,h+2,a)+txt(x,185-h,v,14,f)+txt(x,219,month.slice(2),13,m);
   }).join("")+txt(27,240,"Year-month · first and last months may be partial",12,m);break;
  }
  case "dispatch":{
   art=[...p.repos].sort((x,y)=>y.updatedAt.localeCompare(x.updatedAt)).slice(0,4).map((repo,i)=>
    rect(23,54+i*46,793,40,s,7)+txt(42,80+i*46,truncate(repo.name,32),16,f,650)+txt(451,80+i*46,truncate(repo.language||"—",16),15,a)+txt(676,80+i*46,repo.updatedAt?.slice(0,10)||"—",15,m)).join("");break;
  }
  case "compare":{
   const top=[...p.repos].sort((x,y)=>y.stars-x.stars).slice(0,3);
   const max=Math.max(1,...top.flatMap(r=>[r.stars,r.forks]));
   art=top.map((r,i)=>txt(26,93+i*64,truncate(r.name,21),16,f)+rect(268,72+i*64,343*r.stars/max,12,a)+rect(268,90+i*64,343*r.forks/max,12,g)+txt(640,83+i*64,r.stars+" stars",14,a)+txt(640,103+i*64,r.forks+" forks",14,g)).join("");break;
  }
  case "current":
   art=txt(34,110,truncate(p.name,27),36,f,760)+txt(34,154,truncate(p.bio||"@"+p.login,62),17,m)+txt(34,207,truncate(p.location||"GitHub",32)+"   /   "+p.followers+" followers",16,a)+
    `<g>${blink}<circle cx="709" cy="123" r="65" fill="${s}" stroke="${a}" stroke-width="3"/></g>`+txt(675,138,p.login.slice(0,2).toUpperCase(),40,f,800);
 }
 if(!art||(["delta","moth"].includes(id)&&week.length<14)||(id==="skyline"&&days.length<168)||(id==="rover"&&!days.length))
 art=txt(36,140,id==="dispatch"||id==="compare"?"No public repositories yet":"More contribution history is needed for this chart.",21,m);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="254" viewBox="0 0 840 254" role="img" aria-label="${panels[id][0]} for ${escapeXml(p.login)}">${rect(0,0,840,254,b,14)}${txt(26,35,panels[id][0],19,f,690)}${txt(527,34,"@"+truncate(p.login,31),14,m)}${art}</svg>`;
}
