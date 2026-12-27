import {escapeXml,truncate} from "./utils.ts";
import {signalStrip} from "./live-panels.ts";
import type {ProfileData,PaletteId,AccentId,ReadmeSkinMeta} from "./types.ts";
import {resolveTheme} from "./palettes.ts";

type Brief=[string,string,string,PaletteId,AccentId,"index"|"city"|"signal"|"spectrum","table"|"list"|"cards",string];
export const briefs:Brief[]=[
["solar-flare","Solar Flare","A flaring sun rises behind your activity horizon.","dark","copper","spectrum","cards","delta about repos skills insight ring social"],
["paper-plane","Paper Plane","A paper glider traces the trail to your latest work.","light","cyan","index","list","dispatch focus insight repos heatmap about social"],
["cassini-gap","Cassini Gap","A ringed planet with a satellite for each leading language.","jewel","purple","city","list","moth ring insight languages repos streak"],
["matchbook","Matchbook","Match heads mark the last month of public activity.","warm","red","index","cards","calendar pin repos insight about reach"],
["signal-flag","Signal Flag","A wind chart of the last seven days.","terminal","cyan","signal","list","delta stats insight repos languages rhythm"],
["letterprest","Letterpress","Your initials printed slightly out of register.","light","red","index","table","current about social repos insight stats"],
["jacquard","Jacquard","Contributions woven into a repeating textile.","jewel","green","spectrum","cards","moth heatmap insight repos skills languages"],
["fire-tower","Fire Tower","A beacon over a pine forest.","dark","red","city","cards","skyline about heatmap repos insight pin"],
["tuning-fork","Tuning Fork","Recent pushes drive mirrored sound bars.","dark","cyan","signal","cards","rhythm repos insight languages cadence"],
["airmail","Airmail","Postage stamps and a rotating cancellation mark.","warm","copper","index","table","about insight repos pin social"],
["trace-table","Trace Table","Live repository list styled as a terminal trace.","terminal","green","signal","table","dispatch cadence skills repos diagram insight"],
["cockpit","Cockpit","An aircraft attitude indicator with a public profile readout.","dark","slate","spectrum","table","overview insight repos rhythm skills"],
["canyon-echo","Canyon Echo","Activity carves a canyon through sandstone.","warm","copper","city","cards","rover repos about insight heatmap pulse"],
["snow-globe","Snow Globe","A winter village under drifting snow.","light","cyan","city","cards","skyline heatmap repos insight stats streak"],
["ink-ratio","Ink Ratio","A language split printed as a wide ink specimen.","light","purple","spectrum","list","compare ring languages insight repos about"],
["arc-furnace","Arc Furnace","Sparks radiate from a hot metal monogram.","dark","copper","signal","table","stats streak insight repos cadence"],
["dew-line","Dew Line","Daily activity hangs from a dew-covered thread.","light","green","city","list","about repos pulse insight social"],
["card-catalog","Card Catalog","An alphabetical card drawer for public projects.","warm","green","index","table","dispatch languages repos insight pin skills"],
["retro-taxi","Retro Taxi","A cab passes under a checkered finish line.","warm","red","signal","table","rover overview insight repos about social"],
["polar-ice","Polar Ice","An iceberg mirrors GitHub activity below sea level.","jewel","cyan","spectrum","cards","delta ring streak insight heatmap repos"],
["focusing-screen","Focusing Screen","Focus brackets and a shifting lens around initials.","terminal","slate","index","cards","about pin repos insight skills"],
["bass-clef","Bass Clef","A five-line staff scores your last 24 days.","jewel","purple","spectrum","list","calendar rhythm languages repos insight skills"],
["launch-pad","Launch Pad","Ignition countdown with a lifting rocket.","dark","red","city","table","rover focus pin repos insight heatmap"],
["watchmaker","Watchmaker","Concentric clock faces show contribution and streak totals.","warm","copper","index","table","compare insight reach repos stats streak"],
["packet-loss","Packet Loss","Packets travel along four lanes between commits.","terminal","cyan","signal","list","compare insight snake repos cadence skills"],
["cafe-crema","Cafe Crema","Steam curls above a mug of open source.","warm","copper","index","list","about focus repos insight cadence"],
["warehouse","Warehouse","Inventory stacks show which languages fill the shelves.","terminal","green","index","cards","repos skills insight reach pin"],
["bubble-level","Bubble Level","One contribution meter per week for the last month.","light","cyan","signal","table","stats cadence insight repos rhythm"],
["ginkgo","Ginkgo","A ginkgo fan spreads above a Garden log.","warm","green","city","list","about skills insight heatmap repos"],
["speedway","Speedway","Parallel racetrack lanes trace activity around a bend.","dark","red","signal","table","reach insight rhythm repos stats"],
["comic-impact","Comic Impact","Your star count pops from an inked speech burst.","light","red","index","cards","stats repos insight about social"],
["ocean-buoy","Ocean Buoy","A marker bobs on a sea of contributions.","dark","cyan","city","list","pulse insight heatmap repos rhythm"],
["game-cartridge","Game Cartridge","A handheld cartridge with a scrolling pixel trail.","jewel","red","index","cards","rover snake repos insight rhythm streak"],
["tectonic","Tectonic","Vertical rock layers show a month of activity.","warm","copper","signal","table","cadence about insight repos languages"],
["fingerprint","Fingerprint","Nested contour ridges and a technical identity scan.","terminal","green","index","table","reach repos insight overview skills"],
["honeycomb","Honeycomb","A honeycomb grows with the last six weeks of activity.","warm","copper","spectrum","cards","calendar ring languages skills repos insight"],
["sundial","Sundial","The shadow moves over engraved streak markings.","light","copper","signal","table","rhythm insight repos streak cadence"],
["polaroid-wall","Polaroid Wall","Three overlapping instant prints showcase repositories.","warm","red","index","cards","pin insight repos skills social"],
["geode","Geode","A cut gemstone with rotating facets and language totals.","jewel","purple","spectrum","cards","insight ring repos languages heatmap"],
["metronome","Metronome","A swinging pendulum counts your longest streak.","warm","red","index","table","streak repos insight rhythm skills"],
["vineyard","Vineyard","Clusters ripen across a 45-day calendar.","warm","green","spectrum","list","calendar heatmap repos skills insight languages"],
["cloud-nine","Cloud Nine","Project names drifting through stacked clouds.","light","cyan","city","cards","moth focus repos pulse insight heatmap"],
["blackboard","Blackboard","Chalk geometry for an engineering notebook.","terminal","green","index","list","delta diagram skills repos insight about languages"],
["bonsai","Bonsai","Cloud-pruned branches with a drifting canopy.","light","green","city","list","about insight pulse streak repos"],
["meridian","Meridian","A chart of daily zeniths under a moving meridian.","dark","cyan","signal","table","rhythm insight cadence repos heatmap"],
["bookplate","Bookplate","A library ex libris with a gilded border.","warm","copper","index","list","current social languages repos insight skills"],
["sky-hook","Sky Hook","A moving gantry hoists the featured project.","light","cyan","index","table","pin insight repos reach cadence"],
["scanner-bed","Scanner Bed","A laser reads a barcode made from contribution counts.","terminal","red","signal","cards","stats heatmap repos diagram insight"],
["pinwheel","Pinwheel","A spinning pinwheel of language shares.","light","purple","spectrum","cards","ring skills repos insight pulse"],
["rail-fence","Rail Fence","Repository names mounted on alternating slats.","dark","slate","index","list","about skills repos pin insight"],
["front-page","Front Page","A banner headline and moving news wire.","light","red","index","table","dispatch stats about repos insight reach"],
["lily-pond","Lily Pond","Lilies float above ripple marks for active days.","jewel","green","city","list","moth insight heatmap repos pulse ring"],
["stage-door","Stage Door","A marquee of illuminated bulbs frames the developer.","dark","red","index","cards","current about repos social insight reach"],
["punch-clock","Punch Clock","A month of timecards with marks for active dates.","warm","green","signal","table","cadence insight repos streak rhythm"],
["northbound","Northbound","A compass rose points toward current work.","light","cyan","index","list","focus streak insight about repos"],
["curtain-call","Curtain Call","An opening theatre curtain reveals the lead project.","jewel","red","spectrum","cards","pin social repos insight about"],
["sand-timer","Sand Timer","An hourglass measures the best streak.","warm","copper","signal","table","streak repos pulse insight cadence"],
["frequency-map","Frequency Map","A moving field of interference waves.","terminal","purple","spectrum","table","pulse repos insight rhythm ring"],
["step-counter","Step Counter","Daily totals climb the steps of a podium.","light","green","signal","table","repos insight stats rhythm cadence"],
["prism-lab","Prism Lab","A triangular prism scatters language colors.","dark","purple","spectrum","list","languages repos ring insight skills"],
["weather-deck","Weather Deck","A rain gauge tracks three weeks of GitHub activity.","dark","cyan","signal","cards","insight rhythm repos pulse heatmap"],
["knitting-pattern","Knitting Pattern","Cross stitches track a quarter of activity.","warm","red","city","list","heatmap cadence repos insight pulse"],
["port-authority","Port Authority","An operations manifest with numbered berths.","terminal","copper","index","table","diagram repos insight reach languages"],
["heliograph","Heliograph","A hinged signal mirror catches sunlight.","warm","red","index","table","reach insight repos pin about"],
["morse-code","Morse Code","Daily intensity converted to dots and dashes.","terminal","cyan","signal","table","snake cadence rhythm insight repos"],
["fan-dance","Fan Dance","A folding fan of language percentages.","jewel","red","spectrum","list","languages ring insight repos skills"],
["dock-monitor","Dock Monitor","An oscilloscope displays repository telemetry.","dark","cyan","index","cards","repos stats insight pin ring"],
["ski-pass","Ski Pass","A diagonal piste runs across a perforated lift pass.","light","cyan","index","table","about streak reach insight repos"],
["fossil-record","Fossil Record","A spiral fossil grows by one chamber per day.","warm","copper","city","list","insight cadence repos about languages"],
["submarine","Submarine","A sonar ping travels past project markers.","terminal","green","signal","cards","pulse rhythm insight repos skills"],
["greenhouse","Greenhouse","Five stems grow with language distribution.","light","green","index","cards","focus repos skills pulse insight"],
["riso-proof","Riso Proof","An offset print with three moving registration targets.","light","red","index","list","reach social insight repos skills"],
["pinball-lane","Pinball Lane","A silver ball ricochets down a field of diagonal pins.","jewel","purple","signal","table","snake stats insight repos rhythm"],
["assembly-guide","Assembly Guide","An exploded axonometric stack illustrates the toolchain.","light","slate","index","table","skills diagram repos insight pin"],
["circuit-breaker","Circuit Breaker","A row of breaker switches for the last week.","terminal","red","signal","table","stats cadence diagram insight repos"],
["koi-stream","Koi Stream","Two koi swim through a river of language shares.","warm","red","spectrum","cards","about languages pulse repos insight"],
["skyline-survey","Skyline Survey","Window stacks rank the last fifteen days.","dark","cyan","city","table","skyline stats heatmap repos insight overview"],
["field-compass","Field Compass","A trail winds over a contour map toward a repository.","warm","green","index","list","diagram about insight repos skills pulse"],
["deep-freeze","Deep Freeze","Ice crystals show a week of activity.","jewel","cyan","city","table","pulse streak repos insight heatmap"],
["sine-compass","Sine Compass","A Lissajous curve surrounds your initials.","dark","purple","spectrum","list","pulse repos rhythm insight ring"],
["sports-desk","Sports Desk","A three-column scorecard tracks public results.","light","green","signal","table","stats repos cadence insight rhythm"],
["glass-house","Glass House","Translucent windows for your four largest languages.","jewel","purple","index","cards","languages insight repos ring pulse"],
["sand-dunes","Sand Dunes","A setting sun moves behind rippling dunes.","warm","copper","city","list","repos about insight streak pulse"],
["ticket-office","Ticket Office","A strip of repository tickets leaves the printer.","terminal","green","index","table","repos social pin insight reach"]
];
export const atlas:ReadmeSkinMeta[]=briefs.map(([slug,name,description,previewTheme,,,layout],i)=>({
 slug,name,description,previewTheme,kind:"readme",tier:"free",animated:true,saves:0,featuredScore:290-i,
 tags:["Showcase","Animated",layout==="table"?"Technical":layout==="list"?"Open source":"Creative"],palettes:["dark","light","terminal","warm","jewel"]
}));
export function atlasRecipe(slug:string){
 const r=briefs.find(b=>b[0]===slug);
 if(r)return {accent:r[4],type:r[5],layout:r[6],sections:("hero "+r[7]).split(" ")};
}
export function atlasArt(slug:string,p:ProfileData,palette:PaletteId,accent:AccentId){
 const item=briefs.find(r=>r[0]===slug);
 if(!item)return;
 const {bg:b,ink:f,accent:a,surface:s,border:k,inkSoft:m,heat}=resolveTheme(palette,accent);
 const n=(count:number,fn:(i:number)=>string)=>Array.from({length:count},(_,i)=>fn(i)).join("");
 const sin=Math.sin,cos=Math.cos;
 const tx=(x:number,y:number,val:string|number,size=14,c=f,font="monospace",anchor="start",weight=500)=>
 `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}" fill="${c}">${escapeXml(String(val))}</text>`;
 const line=(d:string,c=a,w=2,fill="none")=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const box=(x:number,y:number,w:number,h:number,c=a,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
 const dot=(x:number,y:number,r:number,c=a,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${w?"none":c}" stroke="${c}" stroke-width="${w}"/>`;
 const group=(el:string,t="",motion="")=>`<g transform="${t}">${el}${motion}</g>`;
 const rot=(x:number,y:number,degrees:number,el:string)=>group(el,`rotate(${degrees} ${x} ${y})`);
 const spin=(x:number,y:number,el:string,d=20)=>group(el,"",`<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="${d}s" repeatCount="indefinite"/>`);
 const drift=(el:string,x=0,y=-8,d=4)=>group(el,"",`<animateTransform attributeName="transform" type="translate" values="0 0;${x} ${y};0 0" dur="${d}s" repeatCount="indefinite"/>`);
 const blink=(el:string,i=0)=>group(el,"",`<animate attributeName="opacity" values="1;.24;1" dur="${2+i%5}s" begin="-${i*.31}s" repeatCount="indefinite"/>`);
 const rays=(x:number,y:number,count:number,el:(i:number)=>string)=>n(count,i=>rot(x,y,360*i/count,el(i)));
 const name=(x:number,y:number,w:number,size=51,font="sans-serif",anchor="start",c=f)=>tx(x,y,truncate(p.name,27),Math.min(size,w/Math.max(1,Math.min(27,p.name.length))/.74),c,font,anchor,800);
 const {contributions:g,totalStars:stars,publicRepos:repos}=p;
 const login="@"+p.login, initials=p.login.slice(0,2).toUpperCase(),lng=(i:number)=>truncate(p.languages[i]?.name||"—",14),repo=(i:number)=>truncate(p.repos[i]?.name||"—",18);
 const total=g.total+" contributions",work=repos+" public repos",star=stars+" stars",run=g.bestStreak+"d best streak",active=g.activeDays+" active days";
 const days=g.days.slice(-365).map(d=>d.count);
 const series=(length:number,fn:(i:number,v:number,c:number)=>string)=>{
  const data=days.slice(-length),peak=Math.max(1,...data);
  return data.map((v,i)=>fn(i,v/peak,v)).join("");
 };
 const band=(x:number,y:number,w:number,h:number,count:number,c=a)=>series(count,(i,v)=>box(x+i*w/count,y-v*h,w/count*.73,v*h+2,c,1));
 const shade=(v:number)=>v?heat[Math.ceil(v*4)]:k;
 const language=(i:number)=>p.languages[i]?.percent||0;
 const label=(x:number,y:number,val:string)=>tx(x,y,val.toUpperCase(),13,m);
 const art=()=>{
 switch(slug){
  case "solar-flare":return dot(420,322,194,a)+spin(420,322,rays(420,322,60,i=>box(419,87-i%5*6,2,31,f)),90)+name(420,65,700,51,"Georgia","middle")+band(20,306,800,108,70,f)+tx(24,183,active)+tx(658,183,star);
  case "paper-plane":return line("M-30 250Q290 316 419 204C570 88 330 60 366 181S560 229 694 93",m,1)+drift(line("M579 67L797 34L697 184L672 106Z",f,2,a)+line("M579 67L672 106L797 34L661 136Z",f,2,b),10,-10)+name(32,112,316,42)+tx(34,149,login)+label(510,280,repo(0));
  case "cassini-gap":return dot(203,155,116,a)+rot(203,155,-25,n(8,i=>line("M"+(12-i*5)+" 155q190 84 382 0",i%2?m:b,4)))+spin(203,155,n(4,i=>dot(203+cos(i*2)*145,155+sin(i*2)*145,4+language(i)/8,f)),28)+name(423,130,378,46,"Georgia")+label(425,176,lng(0)+" / "+language(0)+"%")+tx(425,244,work);
  case "matchbook":return box(26,20,786,280,a,8)+box(40,33,760,190,b)+name(63,102,506,58,"Georgia")+tx(610,84,star,19)+series(31,(i,v)=>box(63+i*23,149,5,74,m)+blink(dot(65+i*23,150,5+6*v,v?a:k),i))+tx(54,273,login,20,b);
  case "signal-flag":return name(28,81,594,56,"monospace")+label(628,75,work)+line("M30 272H810",k)+series(7,(i,v,c)=>drift(box(52+i*110,130,2,140,m)+line("M"+(54+i*110)+" 130l74 22 -74 22Z",a,1,v?a:s)+tx(67+i*110,222,c,22),4*v,0,3+i));
  case "letterprest":return tx(23,236,initials,245,f,"Georgia")+drift(tx(28,230,initials,245,a,"Georgia"),-12,6)+line("M434 32V288",f)+tx(466,69,"Nº "+repos,20)+name(464,175,349,47,"Georgia")+label(466,261,active);
  case "jacquard":return series(168,(i,v)=>rot(16+i%24*35,16+Math.floor(i/24)*35,45,box(2+i%24*35,2+Math.floor(i/24)*35,28,28,shade(v))))+blink(line("M0 242H840",a,5))+name(26,297,502,43)+tx(583,289,active);
  case "fire-tower":return n(29,i=>line("M"+(i*30-24)+" 320l34 -"+(40+i%4*23)+" 34 "+(40+i%4*23)+"Z",k,1,s))+line("M580 320L632 89H710L762 320M626 140L750 278M722 140L592 278",m,6)+box(615,56,112,46,a)+blink(line("M615 62L410 0V114L615 99",a,0,a))+name(30,161,442,54)+tx(33,199,run);
  case "tuning-fork":return series(60,(i,v)=>drift(box(10+i*13.8,161-55*v,8,4+110*v,i%4?m:a,3),0,v*15,2+i%5))+name(22,79,534,60)+label(600,67,active)+tx(26,285,login);
  case "airmail":return n(22,i=>line("M"+(i*40)+" 16l13 -16m-13 320l13 -16",i%2?a:m,10))+box(622,48,159,184,s)+tx(650,157,initials,78,a,"Georgia")+spin(632,189,dot(632,189,68,f,2)+dot(632,189,58,f,1)+tx(593,195,"AIR MAIL",16),35)+name(47,147,510,57,"Georgia")+label(48,194,login)+tx(48,251,work);
  case "trace-table":return box(16,18,809,46,s,8)+n(3,i=>dot(48+i*26,41,7,i?a:m))+tx(168,46,"~/"+p.login+"/projects")+name(32,140,460,49,"monospace")+blink(box(506,109,18,39))+n(4,i=>tx(41,184+i*29,"0"+(i+1)+"   "+repo(i),16,a)+tx(411,184+i*29,lng(i)))+band(575,267,230,150,30);
  case "cockpit":return dot(420,160,143,k)+dot(420,160,129,s)+drift(line("M295 160H545A125 125 0 0 1 295 160",a,1,a),0,7)+rays(420,160,36,()=>box(419,22,2,11,f))+line("M334 160H400L420 178L440 160H506",f,4)+name(23,119,216,40)+tx(24,170,work)+tx(599,142,stars,58,a)+label(604,177,"Stars");
  case "canyon-echo":return n(7,i=>drift(line("M-4 "+(185+20*i)+"Q151 "+(36+i*17)+" 344 218T846 "+(111+25*i)+"V340H0Z",[k,m,a,f,s,a,b][i],1,[k,m,a,f,s,a,b][i]),0,7,i+4))+name(29,70,573,49,"Georgia")+tx(631,67,total);
  case "snow-globe":return dot(643,144,131,s)+dot(643,144,131,m,3)+n(6,i=>box(548+31*i,177-i%3*20,27,49+i%3*20,a)+box(555+31*i,189,9,14,b))+n(45,i=>drift(dot(643+sin(i*7)*(20+i*2),135+cos(i*7)*(25+i*2),2,m),4,16,i%5+3))+box(536,248,215,41,f,10)+name(33,138,445,54,"Georgia")+label(35,191,total);
  case "ink-ratio":return name(26,79,673,61)+tx(715,63,"CMYK",21,a)+n(4,i=>box(30+i*201,106,178,166,s)+drift(dot(119+i*201,187,12+Math.sqrt(language(i))*6,[a,m,f,k][i]),0,6,i+2)+tx(32+i*201,295,lng(i)+" "+language(i)+"%"));
  case "arc-furnace":return spin(162,162,rays(162,162,51,i=>box(162,7+i%4*12,2,21+i%6*3,i%3?a:f)),48)+tx(106,185,initials,88,a)+name(351,138,456,52,"monospace")+box(356,166,430,2,k)+tx(357,216,star+"   /   "+run);
  case "dew-line":return line("M0 18Q420 245 840 18",m)+series(21,(i,v)=>drift(dot(20+i*40,30+113*(1-((i-10)/10)**2)+v*13,2+v*13,a),0,6,i%4+3))+name(420,240,670,55,"Georgia","middle")+tx(420,280,active,14,m,"monospace","middle");
  case "card-catalog":return n(4,i=>drift(box(68-i*12,27+i*62,703+i*23,82,[k,m,a,s][i],8)+tx(83,65+i*62,repo(i),21,i===3?f:b)+tx(651,66+i*62,"FILE 0"+(i+1),13,i===3?f:b),18,0,i+3))+name(49,304,696,37,"Georgia");
  case "retro-taxi":return n(42,i=>box(i*20,i%2*20,20,20,f))+name(27,142,665,65)+tx(32,190,work)+box(0,281,840,4,f)+drift(box(472,229,168,41,a,15)+box(500,203,94,35,a,10)+box(512,209,68,17,b)+dot(510,268,17,f)+dot(609,268,17,f),-288,0,10);
  case "polar-ice":return name(32,77,475,46)+tx(32,121,run)+drift(line("M515 154L620 33L680 112L726 65L806 154L659 294Z",m,1,a)+line("M620 33L637 156L659 294L680 112Z",f,1,f),0,-10)+line("M0 151H840",m,3)+series(30,(i,v)=>box(35+i*15,163,9,5+119*v,shade(v)));
  case "focusing-screen":return n(4,i=>rot(175,159,90*i,line("M58 79V42H95",a,5)))+spin(175,159,rays(175,159,7,()=>line("M175 62L233 136L157 102Z",a,2,k)),18)+tx(144,179,initials,51)+name(350,156,465,49)+tx(352,206,login);
  case "bass-clef":return n(5,i=>box(0,148+23*i,840,1,m))+series(24,(i,v)=>drift(dot(i*34+24,240-v*92,9,v?a:k)+box(i*34+31,198-92*v,2,42,m),0,5,i%5+2))+name(23,74,592,60,"Georgia")+label(609,61,active);
  case "launch-pad":return name(25,130,525,59)+tx(28,187,repo(0),20,a)+drift(line("M591 204Q589 80 651 58Q713 80 711 204Z",f,1,f)+dot(651,134,23,b)+line("M609 216L651 286L690 216Z",a,1,a),0,-34)+line("M529 303H790",k,4);
  case "watchmaker":return rays(181,160,60,i=>box(180,15,2,i%5?7:21,m))+spin(181,160,line("M181 40V187",a,4),60)+dot(181,160,6,f)+box(105,133,152,44,b)+tx(181,166,g.total,35,f,"monospace","middle")+label(108,193,"contributions")+name(372,131,434,53,"Georgia")+tx(373,204,run);
  case "packet-loss":return box(15,15,199,289,s,10)+tx(53,166,initials,86,a)+name(253,87,550,47,"monospace")+n(4,i=>line("M212 "+(143+i*38)+"H803",k)+drift(box(228,138+i*38,40,10,a),463,0,4+i)+tx(705,138+i*38,["STARS","REPOS","STREAK","ACTIVE"][i]));
  case "cafe-crema":return box(0,0,328,320,s)+dot(226,193,47,a,14)+line("M56 153H231Q231 267 145 267T56 153Z",f,1,f)+n(3,i=>drift(line("M"+(97+43*i)+" 128q30 -20 0 -40t0 -40",a,4),7,-19,4+i))+name(373,112,441,58,"Georgia")+tx(378,167,login)+label(378,256,work);
  case "warehouse":return name(34,71,528,46)+tx(625,66,work)+n(5,i=>n(7,j=>blink(box(32+i*159,244-j*21,126,17,language(i)>j*7?a:k),i+j))+tx(32+i*159,290,lng(i)));
  case "bubble-level":return series(28,(i,v)=>dot(55+i%7*42,70+Math.floor(i/7)*60,6+v*14,shade(v)))+box(360,0,480,320,s)+name(390,133,418,48)+line("M390 177H810",a,3)+drift(dot(603,177,16,f),68,0)+tx(391,244,total);
  case "ginkgo":return drift(rays(621,207,42,i=>i<12||i>30?line("M621 207V"+(28+i%4*6),i%3?a:m,16):"")+line("M621 207L648 295",f,5),6,4)+name(37,139,352,41,"Georgia")+tx(37,188,active);
  case "speedway":return n(9,i=>line("M-5 "+(15+i*12)+"H610a"+(145-i*12)+" "+(145-i*12)+" 0 0 1 0 "+(290-i*24)+"H-5",k,7))+drift(box(36,38,86,11,a,4),450,0,3)+name(22,181,442,49)+tx(506,169,star,19,a);
  case "comic-impact":return line("M32 21H807V290H32Z",f,6)+spin(651,154,rays(651,154,15,()=>line("M620 85L651 25L684 86Z",a,1,a)),36)+dot(651,154,91,a)+tx(651,158,stars,47,b,"sans-serif","middle",900)+tx(651,190,"STARS",16,b,"monospace","middle")+rot(61,189,-6,name(64,196,425,56));
  case "ocean-buoy":return name(30,88,581,59,"Georgia")+label(34,141,active)+drift(box(650,101,61,126,a,18)+box(679,58,3,51,m)+blink(dot(681,52,9,"#f84")),0,-24)+n(4,i=>drift(line("M-90 "+(219+i*27)+"q50 -34 100 0"+n(10,()=>"t100 0"),i%2?a:m,5),60,0,4+i));
  case "game-cartridge":return box(24,19,792,282,s,25)+box(61,54,719,180,k,16)+name(92,134,548,54,"monospace")+series(32,(i,v)=>blink(box(96+i*20,184-22*v,14,14,v?a:b),i))+n(32,i=>box(192+i*14,258,9,43,a));
  case "tectonic":return series(31,(i,v)=>rot(15+i*27,160,-14,box(6+i*27,213-109*v,23,264,shade(v))))+drift(line("M0 152L205 122L227 177L511 115L530 160L842 117",a,5),0,7)+name(24,75,520,60)+tx(617,64,active);
  case "fingerprint":return n(14,i=>blink(line("M"+(49+i*10)+" 267v-90a"+(144-i*10)+" "+(144-i*10)+" 0 1 1 "+(288-i*20)+" 0v42",a,3),i))+drift(box(19,18,352,3,f),0,270,6)+name(402,134,410,48,"monospace")+tx(405,175,login)+label(406,270,work);
  case "honeycomb":return series(42,(i,v)=>{const x=451+i%7*51,y=37+Math.floor(i/7)*44+i%2*10;return blink(line("M"+x+" "+y+"l10 -18h20l10 18 -10 18h-20Z",k,1,v?a:s),i)})+name(34,163,384,54,"Georgia")+tx(36,210,active);
  case "sundial":return rays(420,305,60,i=>i<14||i>46?box(418,57,4,28+i%3*10,m):"")+drift(line("M420 305L511 114L453 305Z",a,1,a),-23,0,7)+name(27,56,309,43)+tx(609,57,run);
  case "polaroid-wall":return n(3,i=>rot(141+i*265,121,i*6-7,box(47+i*265,25,209,192,"#fff")+box(56+i*265,35,191,133,[a,k,f][i])+drift(dot(148+i*265,101,33,b),13,-8,3+i)+tx(59+i*265,197,repo(i),14,"#222")))+name(420,292,731,48,"Georgia","middle");
  case "geode":return spin(241,157,rays(241,157,12,i=>line("M241 157L241 19L310 37Z",b,2,i%3?a:m)),41)+dot(241,157,77,b)+tx(241,164,language(0)+"%",31,f,"monospace","middle")+name(441,134,371,45)+label(445,188,lng(0));
  case "metronome":return line("M575 285L662 33L759 285Z",f,3,k)+drift(line("M660 254L603 61",a,8)+box(600,98,38,33,f),88,0,2)+name(34,124,454,57,"Georgia")+tx(42,201,run,25);
  case "vineyard":return line("M27 30Q429 258 821 25",m,5)+series(45,(i,v)=>blink(dot(433+i%9*42+Math.floor(i/9)%2*15,110+Math.floor(i/9)*40,14,v?a:k),i))+name(29,222,365,43,"Georgia")+tx(30,265,active);
  case "cloud-nine":return n(3,i=>drift(dot(490+69*i,86+i*84,41,k)+box(474+69*i,76+i*84,191,48,k,23)+tx(499+69*i,106+i*84,repo(i),13),-39,0,i+4))+name(30,123,355,51)+tx(32,178,work);
  case "blackboard":return box(22,21,796,278,s)+line("M527 247V72L770 247Z",m,3)+drift(dot(644,161,75,a,2),23,0)+tx(554,204,"x² + y²",24)+name(43,121,408,46,"Georgia")+tx(44,170,login);
  case "bonsai":return line("M241 246Q126 206 226 131L212 74M181 180L102 123M211 145L306 136",f,12)+n(3,i=>drift(box([122,46,235][i],[53,106,115][i],149,49,a,25),5,-3,3+i))+line("M110 248H332L307 286H136Z",m,1,m)+name(423,139,389,48,"Georgia")+tx(424,198,run);
  case "meridian":return series(28,(i,v)=>line("M"+(23+i*29)+" 160v-"+(20+101*v),m,2)+dot(23+i*29,140-101*v,4,a))+drift(box(22,12,2,180,a),793,0,13)+name(26,267,550,57)+tx(612,252,total);
  case "bookplate":return n(3,i=>line("M"+(18+i*6)+" "+(16+i*6)+"h"+(804-i*12)+"v"+(288-i*12)+"h-"+(804-i*12)+"Z",i===1?a:m,1))+blink(tx(420,92,"E X   L I B R I S",18,a,"Georgia","middle"))+name(420,184,660,66,"Georgia","middle")+tx(420,250,login,17,f,"monospace","middle");
  case "sky-hook":return line("M41 291V45H781M41 45L725 12L781 45",f,5)+drift(line("M564 45V163L475 207M564 163L650 207",m)+box(439,200,256,88,a)+tx(460,251,repo(0),19,b),84,0,8)+name(72,152,369,40)+tx(74,195,work);
  case "scanner-bed":return series(65,(i,v)=>box(29+i*12,28,2+v*9,160,v?f:m))+drift(box(10,28,820,5,a),0,156,3)+name(28,278,569,49,"monospace")+label(625,262,active);
  case "pinwheel":return spin(419,156,rays(419,156,8,i=>line("M419 156Q269 91 419 16Q380 74 419 156",k,1,i%2?m:a)),22)+name(16,127,248,38)+tx(23,172,truncate(login,31),10)+n(4,i=>tx(601,103+i*41,lng(i)+" "+language(i)+"%",15));
  case "rail-fence":return name(27,78,594,58)+tx(645,63,work)+n(3,i=>drift(box(i%2?113:17,114+i*62,714,48,i===1?a:s)+tx(i%2?146:50,145+i*62,"0"+(i+1)+"    "+repo(i),19,i===1?b:f),i%2?-30:30,0,i+5));
  case "front-page":return box(0,12,840,6,f)+label(22,48,login)+tx(630,48,work)+name(420,162,797,102,"Georgia","middle")+line("M14 201H826",f,2)+box(0,228,840,68,a)+drift(tx(86,269,repo(0)+"   /   "+repo(1)+"   /   "+repo(2),17,b),73,0,7);
  case "lily-pond":return series(56,(i,v)=>dot(17+i*14.5,278,6,shade(v)))+n(4,i=>drift(dot(455+94*i,142+54*cos(3*i),61,a)+line("M"+(455+94*i)+" "+(142+54*cos(3*i))+"l-19 -67h40Z",b,1,b),-13,4,3+i))+name(25,111,338,46,"Georgia")+tx(25,157,active);
  case "stage-door":return n(22,i=>blink(dot(31+i*37,25,6,a)+dot(31+i*37,295,6,a),i))+box(30,53,780,214,s)+tx(420,98,"N O W   S H O W I N G",15,a,"monospace","middle")+name(420,182,690,70,"Georgia","middle")+tx(420,236,work,18,m,"monospace","middle");
  case "punch-clock":return name(29,90,478,52,"monospace")+label(541,77,total)+series(31,(i,v)=>box(21+i*26,153,20,130,s)+dot(31+i*26,262-91*v,7,v?a:k))+drift(line("M39 141V294",f,2),764,0,11);
  case "northbound":return spin(640,149,rays(640,149,8,i=>line("M620 149L640 "+(i%2?69:17)+"L660 149Z",m,1,i%2?a:k)),38)+dot(640,149,31,f)+tx(634,155,"N",17,b)+name(26,141,408,53,"Georgia")+tx(28,197,"Now / "+repo(0));
  case "curtain-call":return n(6,i=>drift(box(i*30,0,32,320,i%2?a:s)+box(808-i*30,0,32,320,i%2?s:a),5*cos(i),-14,3+i))+name(420,133,395,44,"Georgia","middle")+tx(420,209,repo(0),21,m,"monospace","middle");
  case "sand-timer":return line("M91 37H291L90 280H291Z",f,4)+line("M122 244L191 208L256 244L285 276H99Z",a,1,a)+drift(dot(191,159,4,a),0,49,1)+name(382,127,432,55)+tx(388,207,run,26,a);
  case "frequency-map":return n(22,i=>drift(line("M0 "+(26+i*7)+"q131 -36 210 0t210 0t210 0t210 0",i%3?a:m,1),0,8,i%5+2))+name(28,276,497,58)+tx(603,265,active);
  case "step-counter":return n(8,i=>box(24+i*98,287-i*29,98,33+i*29,i%2?k:a)+tx(38+i*98,271-i*29,days.at(i-8)??"—",21))+drift(dot(753,39,19,a),0,15)+name(22,79,473,53)+tx(25,132,total);
  case "prism-lab":return line("M148 42L33 263H303Z",f,3,s)+line("M0 149H145",m,5)+n(5,i=>blink(line("M145 149L427 "+(47+i*55),[a,"#30ceaa","#ff6288","#fdba52","#80aafa"][i],5),i))+name(478,119,339,44)+n(3,i=>tx(479,171+31*i,lng(i)+" / "+language(i)+"%"));
  case "weather-deck":return series(21,(i,v)=>drift(line("M"+(421+i*19)+" 23v"+(24+v*193),v?a:k,5),0,28,i%4+2))+line("M416 273H812",m,3)+name(26,137,364,47)+tx(26,193,active);
  case "knitting-pattern":return series(91,(i,v)=>{const x=42+i%13*29,y=49+Math.floor(i/13)*34;return blink(line("M"+x+" "+y+"l17 17m0 -17l-17 17",v?a:k,5),i)})+name(465,146,344,45,"Georgia")+tx(465,192,total);
  case "port-authority":return rot(87,255,-90,tx(87,255,"MANIFEST",39,a))+box(135,26,2,267,k)+name(174,86,587,52,"monospace")+n(4,i=>tx(177,154+i*39,"0"+(i+1)+"   "+repo(i),17)+blink(dot(754,148+i*39,7,a),i));
  case "heliograph":return drift(rot(228,150,-29,box(70,76,304,149,f,55)+box(86,93,271,115,k,51)+line("M147 200L198 97M196 200L247 97",b,15)),4,-6)+name(439,155,366,49,"Georgia")+tx(440,213,star);
  case "morse-code":return name(419,125,708,65,"monospace","middle")+series(28,(i,v)=>blink(v>.25?box(22+i*29,185,23,8,a):dot(31+i*29,189,5,v?f:k),i))+tx(420,264,total,16,m,"monospace","middle");
  case "fan-dance":return n(24,i=>rot(420,309,i*6-69,blink(line("M420 309L403 39L437 39Z",k,1,i%3?s:a),i)))+name(23,82,283,39,"Georgia")+tx(621,79,lng(0)+" "+language(0)+"%");
  case "dock-monitor":return box(24,27,473,267,k,23)+box(43,46,435,227,b,12)+series(32,(i,v)=>line("M"+(53+i*13)+" 169v-"+(2+v*96),a,6))+drift(line("M52 64V254",m,1),397,0,5)+name(518,132,302,40)+tx(521,181,repo(0))+tx(521,233,star);
  case "ski-pass":return line("M-10 89L275 297L384 218L573 320H0Z",a,1,a)+drift(dot(62,108,12,f),164,121,6)+name(218,83,406,49)+tx(226,138,run)+n(15,i=>dot(655,18+i*21,5,k))+rot(750,268,-90,tx(750,268,work,21));
  case "fossil-record":return series(47,(i,v)=>blink(dot(199+cos(i*.49)*(12+i*2.7),153+sin(i*.49)*(12+i*2.7),4+i*.26,v?a:k),i))+name(399,126,411,52,"Georgia")+tx(401,191,active)+line("M404 227H800",f);
  case "submarine":return n(6,i=>blink(dot(420,344,64+i*43,a,1),i))+n(3,i=>dot(218+i*174,229-i%2*57,9,f)+tx(232+i*174,232-i%2*57,repo(i),11))+name(30,63,558,49,"monospace")+label(610,53,work);
  case "greenhouse":return line("M440 284V132L625 20L808 132V284Z",m,3,s)+n(5,i=>drift(box(483+i*67,140+14*sin(i),4,119,a)+dot(485+i*67,144+14*sin(i),13+language(i)*.22,a),4,0,i+3))+box(462,249,331,32,f)+name(35,152,363,49,"Georgia")+label(36,211,lng(0));
  case "riso-proof":return n(3,i=>drift(dot(165+206*i,119,88,[a,m,k][i],21)+line("M"+(165+206*i)+" 11v213m-105 -106h210",f,1),26*sin(i+1),0,4+i))+name(25,289,552,56)+tx(631,271,work);
  case "pinball-lane":return n(30,i=>dot(442+i%6*62+i%2*23,38+Math.floor(i/6)*59,8,i%2?a:m))+drift(dot(428,34,14,f),278,213,3)+name(27,116,338,44)+tx(31,185,stars,55,a)+label(34,226,"Stars");
  case "assembly-guide":return n(4,i=>drift(line("M36 "+(95+i*50)+"l177 -69 177 69 -177 69Z",f,1,i%2?a:s)+tx(178,95+i*50,lng(i),13,i%2?b:f),0,-7,i+2))+label(445,87,"Build instructions")+name(442,157,365,47)+tx(447,211,work);
  case "circuit-breaker":return name(38,83,582,51,"monospace")+tx(634,76,active)+series(7,(i,v,c)=>box(39+i*111,130,96,158,s,8)+box(61+i*111,154,54,75,b,7)+blink(box(63+i*111,v?158:192,50,34,v?a:m,6),i)+tx(80+i*111,268,c));
  case "koi-stream":return spin(640,162,n(2,i=>rot(640,162,i*180,line("M629 29Q814 32 715 188L779 226L731 158Q763 81 629 90Z",i?m:a,1,i?m:a)+dot(665,60,6,b))),21)+name(42,154,403,48,"Georgia")+label(44,202,lng(0)+" / "+language(0)+"%");
  case "skyline-survey":return series(15,(i,v)=>box(16+i*54,282-137*v,48,38+137*v,k)+n(Math.ceil(v*8),j=>blink(box(27+i*54,283-j*16,25,9,a),i+j)))+name(22,80,594,62)+tx(633,66,active);
  case "field-compass":return n(14,i=>line("M"+(34+i*20)+" 0q-160 183 38 320",k,2))+line("M22 55Q330 83 138 180T326 256",a,5)+blink(dot(326,256,18,a,5))+name(403,118,388,48,"Georgia")+tx(408,167,login)+tx(403,253,repo(0),19,a);
  case "deep-freeze":return series(7,(i,v)=>spin(65+i*117,225,rays(65+i*117,225,6,()=>line("M"+(65+i*117)+" 225v-"+(13+40*v)+"m0 9l9 -8m-9 8l-9 -8",v?a:k,3)),16+i))+name(420,97,681,63,"Georgia","middle")+tx(420,143,run,16,m,"monospace","middle");
  case "sine-compass":return spin(184,161,line("M184 161"+n(231,i=>"L"+(184+124*sin(i*.082))+" "+(161+121*sin(i*.137))),a,2),42)+dot(184,161,48,b)+tx(155,176,initials,42)+name(371,143,448,54)+tx(376,205,total);
  case "sports-desk":return name(25,79,626,64)+drift(box(24,113,595,6,a),185,0,5)+n(3,i=>tx(32+267*i,236,[stars,repos,g.bestStreak][i],81,i===1?a:f,"sans-serif","start",850)+label(34+267*i,281,["Stars","Repositories","Best streak (days)"][i]));
  case "glass-house":return n(4,i=>drift(box(382+i*105,48+i%2*54,98,177,i%2?s:k,49)+tx(431+i*105,128+i%2*54,language(i)+"%",18,f,"monospace","middle")+tx(431+i*105,160+i%2*54,lng(i),10,m,"monospace","middle"),0,18,3+i))+name(23,151,333,44)+tx(25,199,work);
  case "sand-dunes":return drift(dot(684,165,108,a),0,53,10)+n(12,i=>line("M0 "+(195+i*12)+"q230 -81 418 0t422 0V320H0Z",m,1,s))+name(31,95,516,62,"Georgia")+tx(35,139,run);
  case "ticket-office":return box(0,0,267,320,k)+box(215,32,26,256,b,10)+drift(box(226,62,324,200,f)+n(3,i=>tx(251,113+i*52,"#0"+(i+1)+"  "+repo(i),17,b)),29,0,5)+rot(137,288,-90,name(137,288,261,38,"monospace"))+tx(633,152,repos,62,a)+label(634,198,"Public repos");
 }
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="404" viewBox="0 0 840 404" role="img" aria-label="${escapeXml(p.name+" · "+item[1])}">${box(0,0,840,320,b,14)}${art()}${signalStrip(p,resolveTheme(palette,accent),320)}</svg>`;
}
