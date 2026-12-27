import {atlas,atlasRecipe,atlasArt} from "./atlas.ts";
import {signalStrip} from "./live-panels.ts";
import type {AccentId,PaletteId,ProfileData,ReadmeSkinMeta} from "./types.ts";
import {escapeXml,truncate} from "./utils.ts";
import {resolveTheme} from "./palettes.ts";

type Story=[string,string,string,PaletteId,AccentId,"city"|"signal"|"index"|"spectrum","table"|"cards"|"list",string];
const stories:Story[]=[
 ["hiring-brief","Hiring Brief","A hiring summary with projects, skills, activity and a contact link.","dark","green","index","cards","hero about stats repos skills heatmap insight social"],
 ["winter-lights","Winter Lights","A fir tree lit by a year of daily activity, with the busiest day marked.","dark","red","city","list","hero insight streak repos about heatmap moth"],
 ["market-close","Market Close","A ticker for repository stars and thirteen weeks of GitHub activity.","terminal","green","signal","table","hero stats repos insight reach"],
 ["star-system","Star System","Languages orbit your initials. The dots track language share.","jewel","cyan","spectrum","cards","hero skills ring repos insight pulse social"],
 ["firefly-grove","Firefly Grove","Each firefly marks an active day in the last twelve weeks.","dark","green","city","cards","hero about heatmap repos insight streak"],
 ["release-radar","Release Radar","A rotating sweep across your most starred public projects.","terminal","green","signal","table","hero pin insight repos rhythm"],
 ["patchwork-quilt","Patchwork","A stitched quilt of sixteen weeks of contributions.","warm","red","index","list","hero repos languages about insight cadence"],
 ["wave-tape","Wave Tape","An audio waveform driven by your last ninety days of GitHub activity.","jewel","purple","spectrum","cards","hero rhythm repos insight pulse"],
 ["repo-transit","Repo Transit","A rail map connecting repositories to their languages.","light","cyan","index","table","hero about languages repos insight pin"],
 ["night-window","Night Window","A pixel apartment block with lights for active days.","dark","copper","city","list","hero skyline heatmap insight repos stats"],
 ["lab-log","Lab Log","Engineering graph paper with a plotted month of activity.","light","purple","signal","table","hero about cadence repos rhythm insight"],
 ["parcel-label","Parcel Label","A dispatch slip stamped with your public stats and projects.","warm","green","index","cards","hero reach repos about insight overview"],
 ["tidal-pool","Tidal Pool","A reef of language bubbles sized by repository share.","dark","cyan","spectrum","list","hero languages insight repos ring"],
 ["bit-garden","Bit Garden","Fourteen flowers growing with daily contributions.","light","green","city","cards","hero about pulse repos heatmap insight"],
 ["branch-badge","Branch Badge","A branching project diagram with repository labels.","terminal","cyan","signal","list","hero spotlight repos insight reach"],
 ["lunar-log","Lunar Log","A lunar calendar with a phase for each day's relative activity.","jewel","copper","spectrum","table","hero cadence insight repos streak"]
];
export const storiesMeta:ReadmeSkinMeta[]=stories.map<ReadmeSkinMeta>(([slug,name,description,previewTheme],i)=>({
 slug,name,description,previewTheme,tags:["Showcase","Animated",i%2?"Technical":"Creative"],kind:"readme",tier:"free",animated:true,saves:0,featuredScore:190-i,
 palettes:["dark","light","terminal","warm","jewel"]
})).concat(atlas);
export function storyRecipe(slug:string){
 const edition=atlasRecipe(slug);if(edition)return edition;
 const story=stories.find(t=>t[0]===slug);
 if(story)return {accent:story[4],type:story[5],layout:story[6],sections:story[7].split(" ")};
}
export function storyArt(slug:string,p:ProfileData,palette:PaletteId,accent:AccentId){
 const artwork=atlasArt(slug,p,palette,accent);if(artwork)return artwork;
 const meta=storiesMeta.find(t=>t.slug===slug);
 if(!meta)return;
 const {bg,ink,inkSoft:soft,accent:a,border,surface}=resolveTheme(palette,accent);
 const days=p.contributions.days;
 const values=(count:number)=>days.slice(-count).map(d=>d.count);
 const sum=(n:number)=>values(n).reduce((s,x)=>s+x,0);
 const scale=(n:number)=>{const vals=values(n),max=Math.max(...vals,1);return vals.map(v=>v/max)};
 const rep=(count:number,f:(i:number)=>string)=>Array.from({length:count},(_,i)=>f(i)).join("");
 const text=(x:number,y:number,s:number,val:string|number,fill=ink,font="monospace",weight=500)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${s}" font-family="${font}" font-weight="${weight}">${escapeXml(String(val))}</text>`;
 const name=(x:number,y:number,size=47,max=450,font="sans-serif")=>text(x,y,Math.min(size,Math.floor(max/Math.max(1,Math.min(30,p.name.length))/.72)),truncate(p.name,30),ink,font,750);
 const tag=(x:number,y:number)=>text(x,y,14,"@"+p.login,soft);
 const rect=(x:number,y:number,w:number,h:number,c:string,r=0,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" opacity="${opacity}"/>`;
 const dot=(x:number,y:number,r:number,c:string,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}">${extra}</circle>`;
 const line=(path:string,c=a,w=2)=>`<path d="${path}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const glow=(i:number)=>`<animate attributeName="opacity" values="1;.35;1" dur="${2+i%5}s" repeatCount="indefinite"/>`;
 const chart=(n:number,f:(x:number,i:number)=>string)=>scale(n).map(f).join("");
 const label=(n:number)=>sum(n)+" contributions / "+n+" days";
 const repos=p.repos.slice().sort((x,y)=>y.stars-x.stars).slice(0,5);
 const animate=`<animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="5s" repeatCount="indefinite"/>`;
 const top=tag(40,55)+name(40,124);
 let body="";
 switch(slug){
 case "hiring-brief":
  body=rect(26,30,5,248,a)+text(57,58,12,"DEVELOPER PROFILE  /  "+p.login.toUpperCase(),soft)+name(54,126,60,525)+
    text(57,169,19,truncate(p.bio||p.languages.slice(0,3).map(l=>l.name).join("  ·  ")||p.login,43),ink,"sans-serif")+
    text(57,225,14,truncate(p.location||"github.com/"+p.login,42),soft)+text(58,259,16,p.publicRepos+" repositories   /   "+p.totalStars+" stars",a)+
    rect(590,28,222,252,surface,18)+dot(701,124,66,a,glow(4))+text(673,139,42,p.login.slice(0,2).toUpperCase(),bg,"monospace",800)+
    text(622,242,14,p.contributions.activeDays+" active days");
  break;
 case "winter-lights":{
  const year=scale(365);
  body=tag(35,62)+name(34,121,48,385,"Georgia")+text(35,172,18,p.contributions.total+" contributions")+text(35,208,14,"Peak day  /  "+(p.contributions.busiestDay?.date||"—"),soft)+
    rect(617,248,21,44,soft)+year.map((v,i)=>{const row=Math.floor((Math.sqrt(8*i+1)-1)/2),col=i-row*(row+1)/2;return dot(627+(col-row/2)*13,39+row*9,3.7+v,v?(i%3?a:"#ffe594"):"#226249",v&&i%4===0?glow(i):"")}).join("")+
    text(614,32,28,"★","#ffde84");
  break;
 }
 case "market-close":{
  const week=values(91),bars=rep(13,i=>week.slice(i*7,i*7+7).reduce((s,v)=>s+v,0)+" ").trim().split(" ").map(Number);
  body=name(26,67,44)+text(578,59,13,"WEEKLY VOL. / 13W",soft)+rep(13,i=>{
   const h=112*bars[i]/Math.max(1,...bars),x=35+i*60;
   return rect(x,210-h,40,h,a,3,.8)+text(x+6,230,11,bars[i],ink);
  })+rect(0,247,840,63,surface)+dot(22,277,5,a,glow(2))+text(37,282,13,repos.slice(0,4).map(r=>truncate(r.name,14)+" ★"+r.stars).join("    /    "));
  break;
 }
 case "star-system":
  body=top+text(40,173,14,"LANGUAGE ORBITS",a)+text(40,208,14,truncate(p.languages.slice(0,3).map(l=>l.name).join(" + "),40),soft)+dot(627,154,33,a,glow(3))+
   text(615,160,19,p.login.slice(0,2).toUpperCase(),bg)+p.languages.slice(0,5).map((l,i)=>`<g><animateTransform attributeName="transform" type="rotate" from="${i*70} 627 154" to="${i*70+360} 627 154" dur="${13+i*4}s" repeatCount="indefinite"/><circle cx="627" cy="154" r="${53+i*21}" stroke="${border}" fill="none"/>${dot(680+i*21,154,4+Math.sqrt(l.percent),i%2?a:ink)}</g>`).join("");
  break;
 case "firefly-grove":{
  body=`<defs><radialGradient id="glow"><stop stop-color="${a}" stop-opacity=".54"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient></defs>`+dot(680,180,280,"url(#glow)")+
    dot(717,97,45,ink)+dot(700,82,42,bg)+
    rep(2,k=>rep(39,i=>{
      const x=i*22-10,h=32+Math.round((Math.cos(i*19)+1)*23)+Math.max(0,x-340)*.16+k*5;
      return `<path d="M${x} ${314-h+k*38}l-37 ${h}h74Z" fill="${k?bg:surface}"/>`;
    }))+
    chart(84,(v,i)=>v?dot(385+i*137%437,46+i*79%214,1+v*3,a,glow(i)):"")+
    tag(40,64)+name(40,137,49,340,"Georgia")+text(40,185,17,values(84).filter(Boolean).length+" nights lit",a)+text(40,210,13,label(84),soft);
  break;
 }
 case "release-radar":
  body=tag(36,49)+name(36,98,34,380)+
   repos.map((r,i)=>text(38,142+i*28,14,"0"+(i+1)+"   "+truncate(r.name,23),ink)+text(334,142+i*28,14,"★ "+r.stars,a)).join("")+
   rep(4,i=>`<circle cx="640" cy="154" r="${32*i+35}" fill="none" stroke="${a}" stroke-opacity=".42"/>`)+
   line("M498 154H782M640 12V296",border)+
   `<path d="M640 154L640 23A131 131 0 0 1 747 78Z" fill="${a}" opacity=".22"><animateTransform attributeName="transform" type="rotate" from="0 640 154" to="360 640 154" dur="8s" repeatCount="indefinite"/></path>`+
   repos.map((r,i)=>{const x=640+Math.cos(i*2.4)*(47+i*16),y=154+Math.sin(i*2.4)*(47+i*16);return dot(x,y,4+Math.min(8,r.stars),a,glow(i))+text(x+12,y-5,11,"0"+(i+1))}).join("");
  break;
 case "patchwork-quilt":
  body=chart(112,(v,i)=>{
   const x=22+Math.floor(i/7)*25,y=65+(i%7)*25;
   return rect(x,y,24,24,v?a:border,2,.25+v*.75)+`<path fill="${v?ink:bg}" d="M${x} ${y}l24 24h-24Z" opacity=".28"/>`;
  })+text(22,44,12,"16 WEEKS   /   PATCHWORK")+name(459,130,42,352,"Georgia")+tag(461,165)+text(461,214,14,label(112),soft)+dot(443,210,5,a,glow(3));
  break;
 case "wave-tape":
  body=name(28,70,54,520)+text(548,61,13,"SIDE A   /   "+sum(90)+" CONTRIBUTIONS",soft)+
   chart(90,(v,i)=>rect(30+8.7*i,164-68*v,5,Math.max(3,v*136),i%8===0?ink:a,2))+
   `<rect x="30" y="90" width="2" height="150" fill="${ink}"><animate attributeName="x" values="30;808;30" dur="16s" repeatCount="indefinite"/></rect>`+tag(30,277)+text(614,277,13,"LAST 90 DAYS",soft);
  break;
 case "repo-transit":
  body=name(34,69,42,530)+text(635,62,13,"PROJECT TRANSIT",soft)+line("M40 168H800",a,9)+
   repos.map((r,i)=>{const x=92+i*158,y=i%2?112:225;return line(`M${x} 168v${y-168}`,ink,3)+dot(x,168,13,ink)+dot(x,168,7,bg,glow(i))+text(x-54,y+(i%2?-8:18),12,truncate(r.name,17))+text(x-54,y+(i%2?10:36),11,truncate(r.language||"Code",16),soft)}).join("");
  break;
 case "night-window":
  body=rep(12,i=>rect(401+34*i,56+(i*83)%72,32,268,surface,3))+
    chart(84,(v,i)=>rect(408+34*Math.floor(i/7),137+21*(i%7),18,12,v?a:border,1,.34+.66*v))+
    dot(642,57,21,ink)+line("M415 39l36 12",a)+dot(451,51,3,ink,glow(2))+
    tag(30,59)+name(30,126,44,354)+text(30,197,24,p.contributions.activeDays+" active days")+text(30,231,14,label(84),soft);
  break;
 case "lab-log":{
  const pts=scale(30).map((v,i)=>[33+26.5*i,232-115*v]);
  body=rep(15,i=>line("M0 "+i*22+"H840",border,.6))+rep(39,i=>line("M"+i*22+" 0V310",border,.6))+
   name(31,67,44)+text(566,57,13,"FIG 01   /   ACTIVITY",soft)+
   line(pts.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(""),a,4)+pts.map(([x,y],i)=>dot(x,y,i===29?7:3.5,ink,i===29?glow(i):"")).join("")+text(33,278,15,label(30))+tag(510,278);
  break;
 }
 case "parcel-label":
  body=rect(18,18,804,274,ink,10)+rect(20,20,800,270,bg,9)+line("M534 20V289M20 197H534",ink)+
   text(40,56,14,"DISPATCH   /   "+p.publicRepos+" PUBLIC REPOSITORIES")+name(40,130,48)+tag(40,170)+
   text(40,251,21,truncate(repos[0]?.name||p.login,26),ink,"monospace",700)+text(568,65,14,"GITHUB  /  "+p.totalStars+" STARS",soft)+
   rep(46,i=>rect(564+5*i,111,1+(p.login.charCodeAt(i%p.login.length)%4),105,ink))+
   `<g>${animate}${text(565,257,13,"OPEN SOURCE   ↗",a)}</g>`;
  break;
 case "tidal-pool":
  body=top+text(40,172,16,"Language share",soft)+
   p.languages.slice(0,4).map((l,i)=>{const x=[550,722,697,439][i],y=[122,93,226,238][i],r=32+Math.sqrt(l.percent)*(i?3:6);return `<g>${i%2?animate:""}${dot(x,y,r,i%2?surface:a)}${text(x-26,y+4,14,l.percent+"%",i%2?ink:bg)}</g>`+text(40+(i%2)*175,219+Math.floor(i/2)*32,14,truncate(l.name,13)+" "+l.percent+"%",ink)}).join("")+dot(797,176,6,a,glow(2));
  break;
 case "bit-garden":
  body=name(30,66,48)+text(566,57,14,label(14),soft)+
    chart(14,(v,i)=>{const x=48+i*57,y=250-123*v;return line(`M${x} 269V${y}`,a,4)+line(`M${x} ${y+24}l13 -11`,a,5)+(v?rep(6,j=>dot(x+12*Math.cos(j*Math.PI/3),y+12*Math.sin(j*Math.PI/3),9,j%2?a:ink,glow(i)))+dot(x,y,8,bg):dot(x,y,4,a))})+line("M20 269H820",ink,2);
  break;
 case "branch-badge":
  body=top+text(40,190,14,"PUBLIC PROJECTS",a)+text(40,229,24,String(p.publicRepos))+
   repos.map((r,i)=>line(`M385 155C470 155 465 ${51+i*51} 550 ${51+i*51}`,a,2)+dot(550,51+i*51,6,ink,glow(i))+text(572,56+i*51,14,truncate(r.name,26))).join("")+dot(385,155,11,a);
  break;
 case "lunar-log":
  body=name(38,112,46,340,"Georgia")+tag(38,153)+text(38,221,15,label(28),soft)+
   chart(28,(v,i)=>{const x=434+i%7*58,y=58+Math.floor(i/7)*62;return dot(x,y,21,border)+dot(x,y,Math.sqrt(v)*20,a,i===27?glow(i):"")+(v>0&&v<1?dot(x-7,y-4,Math.sqrt(v)*13,border):"")});
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="394" viewBox="0 0 840 394" role="img" aria-label="${escapeXml(p.name)} · ${meta.name}">${rect(0,0,840,310,bg,15)}${body}${signalStrip(p,resolveTheme(palette,accent),310)}</svg>`;
}
