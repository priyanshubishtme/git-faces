import {rooms,roomStyles} from "./rooms.ts";
import type {PortfolioSkinMeta,ProfileData} from "./types.ts";
import {escapeXml as esc,truncate} from "./utils.ts";

type Entry=[string,string,PortfolioSkinMeta["style"],string,string,string,string];
const index:Entry[]=[
 ["print-ring","Print Ring","3D","e4def3","27213a","573c91","Projects rotate in a lilac portrait gallery. Pause the ring to open a project."],
 ["stacking-cards","Stacking Cards","Product","0b0b0b","fffff5","e8fe63","A stack of full-width case studies that pin as you scroll."],
 ["long-hall","Long Hall","3D","080919","edf3ff","91aaff","Walk a corridor of project covers with a linked index."],
 ["dockyard","Dockyard","Technical","061e31","f2f7f9","ff9d58","An overhead cargo ship carries your repositories. Select a container to open its project."],
 ["redline","Redline Supply","3D","190306","fff1dc","ff6045","A rotating metal can with your handle screen-printed on the label. Projects appear in a product catalogue."],
 ["blue-hour","Blue Hour","Creative","091524","f3efe9","fed19d","A layered alpine panorama at dusk. Discover projects along the ridgeline."],
 ["runout","Runout Records","3D","f4ebd9","251d15","af3217","Pull a spinning LP from a record sleeve. Repositories make up the track list."],
 ["tabloid","Sunday Compiler","Editorial","faf4e6","231f1a","97352a","A broadsheet front page with project columns, a masthead and a statistics ticker."],
 ["cube-vault","Cube Vault","3D","08090b","ecf2ea","c2fa44","Six project faces on a translucent rotating cube. Pause it to inspect the work."],
 ["cobalt-desk","Cobalt Desktop","Technical","133ed5","ffffff","fff283","A retro desktop with open file windows and project folders."],
 ["folio-spines","Shelf Life","3D","f4eede","15291d","b03b23","Browse a shelf of project volumes. Hover over the spines to lift a book."],
 ["railway","Departure Board","Technical","101112","f5f2e6","ffb21a","A station clock and an arrivals board with repository names, languages and stars."],
 ["orchid","Orchid House","Creative","280f30","fff2fe","ffada1","A botanical title sequence, with opening petals and illustrated project tiles."],
 ["press-pass","Press Pass","Recruiter","d8e1e8","122b42","14509a","A swinging developer badge, skill tags and a compact CV."],
 ["scoreboard","Match Point","Product","073c2c","f4ffe9","d9fc4e","An animated tennis court, score tiles and a project ladder."],
 ["storyboard","Frame Advance","Editorial","151413","f6f1df","fc8a62","A moving contact sheet with individual repository frames and film credits."]
];
export const exhibitions:PortfolioSkinMeta[]=index.map<PortfolioSkinMeta>(([slug,name,style,bg,fg,accent,description])=>({
 slug,name,style,bgHex:"#"+bg,fgHex:"#"+fg,accentHex:"#"+accent,description,
 kind:"portfolio",tier:"free",animated:true,tags:["Motion",style,"Showcase"],likes:0,saves:0,
 author:{name:"GitFaces",handle:"gitfaces",url:"https://github.com/priyanshubishtme/git-faces"}
})).concat(rooms);
const repeat=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const common=`
:root{--line:color-mix(in srgb,var(--fg) 23%,var(--bg));--mute:color-mix(in srgb,var(--fg) 78%,var(--bg));--tint:color-mix(in srgb,var(--accent) 14%,var(--bg))}
.wrap{width:100%;max-width:1320px;padding:24px clamp(18px,5vw,82px) 48px}
header{margin:0 0 24px;padding-bottom:12px}main{display:flow-root}
h1{font-size:clamp(34px,5.3vw,78px);line-height:.99;letter-spacing:-.058em;text-wrap:balance}
.lead{margin:16px 0 24px;font-size:clamp(16px,1.5vw,20px)}
.intro{padding:24px 0}.artwork{position:relative;min-width:0}
main section{clear:both;margin-top:42px}.grid{counter-reset:number}
.repo-card{counter-increment:number;transition:transform .3s}
.repo-card:hover,.repo-card:focus-visible{transform:translateY(-5px)}
.grid:not(.custom) .repo-card:before{content:counter(number,decimal-leading-zero);font:13px monospace;color:var(--accent)}
.grid:not(.custom) .repo-head strong{font-size:clamp(18px,2vw,27px);letter-spacing:-.035em}
.stats>div{min-width:0}.stats .mono{font-size:11px}.lang-row{gap:8px}
@media(min-width:801px){.duo{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5%}.duo>*{min-width:0}.duo:has(>:only-child){display:block}}
@media(max-width:800px){.duo{display:flex;flex-direction:column;align-items:stretch}.duo .artwork{order:-1}.intro{width:100%}}
@keyframes hovercraft{to{transform:translateY(-12px) rotate(3deg)}}
@keyframes turntable{to{transform:rotate(360deg)}}
@keyframes crawl{to{transform:translateX(-50%)}}
@keyframes unfold{from{transform:translateY(15px);opacity:.3}}
.intro{animation:unfold .7s ease-out}
`;
const rows=`.grid:not(.custom){grid-template-columns:1fr;gap:0}.grid:not(.custom) .repo-card{border:0;border-top:1px solid var(--line);border-radius:0;padding:20px 0}
@media(min-width:800px){.grid:not(.custom) .repo-card{display:grid;grid-template-columns:42px 1fr 1.2fr .55fr;gap:20px;align-items:center}.grid:not(.custom) .repo-meta{margin:0}}`;
const styles:Record<string,string>={
 "print-ring":rows+`.orbit{position:relative;height:clamp(315px,41vw,520px);perspective:1100px;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at center,#fff9,transparent 64%)}
 .carousel{width:clamp(72px,13vw,166px);aspect-ratio:.72;position:relative;transform-style:preserve-3d;animation:ring-turn 39s linear infinite;transform:rotateX(-12deg) rotateY(-18deg)}
 @keyframes ring-turn{from{transform:rotateX(-12deg) rotateY(-18deg)}to{transform:rotateX(-12deg) rotateY(342deg)}}
 .orbit:is(:hover,:focus-within) .carousel,.orbit:has(input:checked) .carousel{animation-play-state:paused}
 .carousel a{position:absolute;inset:0;display:flex;align-items:end;padding:10px;color:white;text-decoration:none;font:italic clamp(11px,1.6vw,25px)/1 Georgia;border:4px solid white;box-shadow:0 19px 18px #493c791c;text-shadow:0 2px 5px #111;transition:scale .4s}
 .carousel a:hover{scale:1.1}.orbit label{position:absolute;bottom:6px;font:12px monospace;cursor:pointer}
 .intro{text-align:center}.intro h1,.intro .lead{margin-inline:auto}.intro h1{font-family:Georgia;font-weight:400;letter-spacing:-.06em}`,
 "stacking-cards":`.intro{padding-block:8vw}.intro h1{font-size:clamp(52px,8vw,120px);font-weight:500;line-height:.93;max-width:14ch}
 .intro .lead{margin-left:auto}.cta{background:var(--accent);border-radius:34px}.deckTitle{font:bold 14px monospace;letter-spacing:.14em;color:var(--accent)}
 .grid:not(.custom){display:block}.grid:not(.custom) .repo-card{background:#e7ebdf;color:#15190a;position:sticky;top:20px;border-radius:35px;padding:clamp(24px,5vw,72px);min-height:355px;margin:0 0 25px;box-shadow:0 -14px 34px #0003}
 .grid:not(.custom) .repo-card:nth-child(3n+1){background:#e8fe63}.grid:not(.custom) .repo-card:nth-child(3n+2){background:#b6a8ff}
 .grid:not(.custom) .repo-card :is(p,.repo-meta),.grid:not(.custom) .repo-card:before{color:inherit}.grid:not(.custom) .repo-head strong{font-size:clamp(34px,6vw,86px);line-height:1;letter-spacing:-.07em}
 .grid:not(.custom) .repo-card p{max-width:39ch;font-size:18px}.grid:not(.custom) .repo-card:hover{transform:none}
 @media(prefers-reduced-motion:reduce){.grid:not(.custom) .repo-card{position:static}}`,
 "long-hall":rows+`.hall{position:relative;perspective:650px;overflow:hidden;isolation:isolate;height:clamp(370px,52vw,680px);background:linear-gradient(#03030f,#212555 52%,#070814 52%,#32385b);border-radius:12px}
 .hall a{position:absolute;width:25%;height:58%;top:21%;border:2px solid #cbe2ff;color:white;display:flex;padding:3%;align-items:end;box-shadow:0 0 28px #609fff70;text-shadow:0 1px 5px #000;text-decoration:none;font-size:clamp(10px,2vw,26px);animation:hallLight 4s infinite alternate}
 .hall a:hover{outline:5px solid white;animation-play-state:paused}.hall b{position:absolute;top:44%;width:30%;left:35%;font:600 clamp(11px,2vw,22px) monospace;text-align:center;z-index:4}
 @keyframes hallLight{to{box-shadow:0 0 38px #da89ff9e}}.intro h1{max-width:100%;font-weight:400}`,
 dockyard:`.sea{position:relative;aspect-ratio:2.15;overflow:hidden;background:repeating-radial-gradient(ellipse at 45% -50%,#055276 1%,#054568 1.3%,#084562 2.1%,#175c79 2.4%);border-radius:16px;display:grid;place-items:center}
 .ship{display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:1fr 1fr;gap:3px;position:relative;width:76%;height:48%;background:#aeb4ae;border:4px solid #162f40;border-radius:15% 39% 39% 15%;padding:3% 11% 3% 8%;box-shadow:0 26px 50px #001938;animation:shipping 9s ease infinite alternate}
 .ship:before{content:"";position:absolute;left:4%;top:12%;width:6%;height:76%;background:repeating-linear-gradient(#eee 0 7px,#143855 8px 11px);box-shadow:4px 4px 4px #0005}
 .ship a{color:#fff;display:grid;place-items:center;text-decoration:none;font:bold clamp(10px,2vw,23px) monospace;background:repeating-linear-gradient(90deg,#b8401a 0 5px,#9c320e 6px 8px);transition:.4s}
 .ship a:nth-child(3n){background:#17425b}.ship a:is(:hover,:focus-visible){background:#061c2b;transform:translateY(-14px);outline:2px solid white}.ship:hover{animation-play-state:paused}
 @keyframes shipping{from{transform:translateX(-6%) rotate(-9deg)}to{transform:translateX(6%) rotate(-6deg)}}
 .intro{display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:12px}.intro h1{grid-column:1;grid-row:2;font-weight:400}.intro .lead{grid-column:2;grid-row:2}.cta{width:fit-content}.repo-card{background:var(--tint)}
 @media(max-width:650px){.intro{display:block}.ship{width:92%;height:64%}}`,
 redline:`body{background:radial-gradient(ellipse at 52% 320px,#b31c1b,transparent 48%),var(--bg)}
 .billboard{display:grid;place-items:center;isolation:isolate;position:relative;min-height:clamp(320px,43vw,590px)}
 .billboard>strong{font:1000 clamp(54px,13vw,192px)/.78 Arial;letter-spacing:-.09em;text-align:center;text-transform:uppercase;transform:skew(-10deg);max-width:100%}
 .product{position:absolute;top:6%;height:86%;aspect-ratio:.46;perspective:1100px;transform:rotate(13deg);animation:drink 5s ease-in-out infinite alternate;filter:drop-shadow(12px 32px 16px #16000199)}
 @keyframes drink{to{transform:translateY(-4%) rotate(-7deg)}}
 .tin{height:100%;background:linear-gradient(90deg,#380007,#f94342 19%,#c9051e 36%,#e81c30 64%,#610312 91%,#f15a5e);border-radius:11% 11% 13% 13%/8%;border-block:7px solid #c4b2aa;overflow:hidden;position:relative;display:grid;place-items:center}
 .tin:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#fff4 14%,transparent 29%,transparent 75%,#0006 90%,transparent),repeating-linear-gradient(0deg,transparent 0 4px,#fff1 5px);box-shadow:inset 0 7px 10px #3c0010aa,inset 0 -6px 9px #360000}
 .tin b{writing-mode:vertical-rl;transform:rotate(180deg);font:1000 clamp(35px,6vw,88px)/1 Arial;letter-spacing:-.08em;color:#fff0c9}
 .tin small{font:bold 10px monospace;text-transform:uppercase;max-width:85%;text-align:center;color:white}
 .intro{display:flex;align-items:center;gap:4%;justify-content:space-between;border-top:1px solid var(--line);flex-wrap:wrap}.intro h1{font-size:clamp(28px,3vw,52px)}.intro .lead{max-width:34ch}
 .grid:not(.custom) .repo-card{background:#ffffff0c;border-radius:18px}.stats{color:var(--accent)}`,
 "blue-hour":`.wrap{max-width:none;padding-top:0}header{padding:24px 0;position:relative;z-index:2}
 .scenic{min-height:clamp(520px,63vw,800px);position:relative;display:grid;align-items:start;isolation:isolate;margin-inline:calc(-1 * clamp(18px,5vw,82px));margin-top:-104px;padding:clamp(128px,13vw,180px) 7vw 190px;background:linear-gradient(#0a1b38,#586b92 42%,#fcb889 72%,var(--bg))}
 .scenic svg{position:absolute;bottom:0;width:100%;left:0;z-index:-1}
 .scenic h1{font:italic 500 clamp(40px,6vw,100px)/1 Georgia;letter-spacing:-.05em;margin-inline:auto}
 .scenic .intro{text-align:center;text-shadow:0 2px 18px #01143199}.scenic .lead{margin-inline:auto;color:#fff}.cta{border-radius:32px;text-shadow:none}
 .mist{animation:drift 15s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(-60px)}}
 .grid:not(.custom) .repo-card{background:linear-gradient(145deg,#253754,transparent);border-radius:0;padding:30px}
 .grid:not(.custom) .repo-card:first-child{grid-column:1/-1;border-left:4px solid var(--accent)}`,
 runout:rows+`.record{width:100%;aspect-ratio:1.35;isolation:isolate;perspective:900px}
 .disc,.cover{position:absolute;top:8%;width:62%;aspect-ratio:1;box-shadow:1px 15px 22px #26170733}
 .disc{right:2%;border-radius:50%;background:radial-gradient(circle,#eee 1%,#2e2019 1.4%,#d3552e 2% 29%,transparent 30%),repeating-radial-gradient(#1118 0 1px,#0000 2px 3px),conic-gradient(#111,#444,#111,#151515,#555,#111);animation:turntable 6s linear infinite}
 .cover{left:1%;background:#ee5c29;overflow:hidden;color:#241a18;transition:transform .5s;transform:rotateY(-12deg);transform-origin:left;padding:6%;display:flex;flex-direction:column;justify-content:space-between}
 .record:hover .cover{transform:rotateY(-42deg)}
 .cover b{font:900 clamp(25px,4vw,66px)/.9 Arial;letter-spacing:-.07em}.cover i{height:58%;background:repeating-radial-gradient(circle at 100% 50%,#221c18 0 7px,#ffdd98 8px 15px)}
 .intro h1{font-family:Georgia;font-weight:400}.grid:not(.custom) .repo-card:before{font-size:21px}`,
 tabloid:`header{border-top:5px solid;padding-top:12px}.mast{font:bold clamp(38px,9vw,145px)/1 Georgia;text-align:center;border-bottom:5px double;padding-bottom:20px;letter-spacing:-.075em}
 .intro{display:grid;grid-template-columns:1.4fr 1fr;column-gap:6%;align-items:start}.intro h1{grid-row:span 3;font-family:Georgia;line-height:.95}.cta{width:fit-content}.lead{font-family:Georgia}
 .stats{margin:0;padding:12px 0;border-block:2px solid}.stat-num{font:italic 32px Georgia}
 .grid:not(.custom){gap:0;border-top:1px solid}.grid:not(.custom) .repo-card{border-radius:0;border-width:0 1px 1px 0;font:17px Georgia}.grid:not(.custom) .repo-card:nth-child(odd) strong{font-style:italic}
 @media(max-width:650px){.intro{display:block}}`,
 "cube-vault":rows+`.vault{display:grid;place-items:center;perspective:1100px;height:clamp(340px,44vw,570px);--size:clamp(130px,21vw,290px);background:radial-gradient(circle,#c2fa441c,transparent 68%)}
 .box{position:relative;width:var(--size);height:var(--size);transform-style:preserve-3d;transform:rotateX(-20deg) rotateY(34deg);animation:tumble 24s linear infinite}
 .vault:is(:hover,:focus-within) .box{animation-play-state:paused}
 .box span{position:absolute;inset:0;padding:10%;border:1px solid var(--accent);display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(145deg,#171d0ee6,#101408d9);box-shadow:inset 0 0 55px #c2fa4438;color:var(--accent);font:600 clamp(14px,2vw,26px)/1 monospace;backface-visibility:hidden}
 .box b{font-size:clamp(32px,6vw,75px)}@keyframes tumble{0%{transform:rotateX(-20deg) rotateY(34deg)}50%{transform:rotateX(20deg) rotateY(214deg)}100%{transform:rotateX(-20deg) rotateY(394deg)}}
 .cta{background:var(--accent);border-radius:32px}.stats{border:0;background:var(--tint);padding:22px}`,
 "cobalt-desk":`body{background-image:radial-gradient(#ffffff35 1px,transparent 1px);background-size:18px 18px}
 .window{max-width:720px;margin:60px auto;background:#e2e2de;color:#111;border:2px solid;box-shadow:8px 8px #151535,18px 18px #ffff80;transform:rotate(-2deg);transition:transform .3s}
 .window:hover{transform:rotate(0)}.window>b{display:block;background:#111166;padding:7px;color:white;font:14px monospace}
 .window .intro{padding:6%}.window h1{font:700 clamp(27px,4vw,52px)/1.05 monospace;letter-spacing:-.06em}.window .lead,.window .intro span{color:#282833!important}.window .cta{background:#161686;color:white}
 .grid:not(.custom){grid-template-columns:repeat(auto-fill,minmax(min(180px,100%),1fr))}
 .grid:not(.custom) .repo-card{border:0;color:white;gap:9px}.grid:not(.custom) .repo-card:before{content:"";width:70px;height:54px;clip-path:polygon(0 0,40% 0,50% 15%,100% 15%,100% 100%,0 100%);background:linear-gradient(#ffe08c 26%,#fff287 27%)}
 .grid:not(.custom) .repo-head strong{font:600 17px monospace}.repo-card p,.repo-meta{color:#fff}.cta{border-radius:0}`,

 "folio-spines":rows+`.shelf{display:flex;align-items:end;height:clamp(235px,32vw,420px);padding:0 5%;border-bottom:12px solid #745139;box-shadow:0 18px 20px -14px #391d1866;perspective:700px}
 .shelf a{flex:1;max-width:15%;writing-mode:vertical-rl;text-decoration:none;color:#fff3cd;font:600 clamp(12px,2vw,24px) Georgia;display:grid;place-items:center;box-shadow:inset -6px 0 12px #0005,inset 4px 0 4px #fff2;border-radius:5px;transition:transform .35s;position:relative}
 .shelf a:before,.shelf a:after{content:"";position:absolute;top:6%;width:100%;border-top:4px double}.shelf a:after{top:91%}
 .shelf a:is(:focus-visible,:hover){transform:translate3d(0,-16px,28px)}
 .intro h1{font:500 clamp(40px,6vw,80px)/1 Georgia;max-width:23ch}.intro{max-width:900px;margin:auto}.grid:not(.custom) .repo-head strong{font-family:Georgia}`,
 railway:rows+`.clock{display:grid;place-items:center;aspect-ratio:1;max-width:320px;width:70%;margin:auto;border-radius:50%;background:repeating-conic-gradient(#f5f2e6 0 1deg,transparent 1deg 6deg);position:relative}
 .clock:before{content:"";position:absolute;inset:8%;background:var(--bg);border-radius:50%}
 .clock i{width:3%;height:39%;position:absolute;top:11%;background:#fff;transform-origin:50% 100%;transform:rotate(50deg)}
 .clock i+i{transform:rotate(-64deg);height:30%;top:20%}.clock i:last-child{background:var(--accent);width:1%;animation:turntable 60s steps(60) infinite}
 h1{font-family:monospace;font-size:clamp(32px,4.2vw,59px);text-transform:uppercase}.cta{background:var(--accent)}
 .grid:not(.custom) .repo-card{font:14px monospace;padding:14px;background:#202122;margin:4px 0;border-radius:5px}.repo-head strong{color:var(--accent)}
 .stats{background:repeating-linear-gradient(0deg,#1a1b1c 0 2px,#222325 3px 4px);padding:20px}.stat-num{font-family:monospace}`,
 orchid:`.flower{width:100%;aspect-ratio:1;display:grid;place-items:center;isolation:isolate;filter:drop-shadow(0 0 40px #fa777727)}
 .flower i{position:absolute;width:35%;height:47%;bottom:50%;transform-origin:50% 100%;border-radius:90% 15% 88% 10%;background:radial-gradient(ellipse at bottom,#fff1a6,#fc864d 15%,#da367a 42%,#a952a3 67%,#ffbbbf);border:1px solid #ffc5af88;transform:rotate(var(--a));opacity:.85;animation:bloom 7s infinite alternate ease-in-out}
 .flower i:nth-child(even){height:35%;width:23%;z-index:1;background:linear-gradient(#ffdfdc,#fc5e97,#8b141a)}
 @keyframes bloom{to{transform:rotate(calc(var(--a) + 31deg)) scale(.76)}}
 h1{font:italic 400 clamp(46px,6.7vw,99px)/.95 Georgia;letter-spacing:-.075em}.cta{border-radius:50%;padding:25px;background:var(--accent)}
 .grid:not(.custom) .repo-card{padding:42px 26px;border-radius:60px 0;background:linear-gradient(150deg,#ea418133,transparent)}.repo-head strong{font:italic 26px Georgia}`,
 "press-pass":rows+`.pass{width:min(300px,76%);margin:54px auto 44px;border-radius:22px;background:#fafaf6;box-shadow:0 14px 30px #11274442;position:relative;transform-origin:50% -88px;animation:sway 6s ease-in-out alternate infinite;overflow:visible;padding:25px 22px}
 @keyframes sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
 .pass:before{content:"";position:absolute;top:-75px;width:30px;left:calc(50% - 15px);height:96px;background:repeating-linear-gradient(45deg,#1a419b 0 6px,#184fbe 7px 9px);border-bottom:8px solid #6c7481;border-radius:4px}
 .pass b{background:var(--accent);display:grid;place-items:center;color:var(--bg);font:700 80px/1.8 Arial;margin:16px 0;border-radius:8px}
 .pass:after{content:"";display:block;height:30px;margin-top:25px;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 6px,#111 6px 12px,transparent 12px 14px)}
 .lang-row{border-radius:40px;background:white}.intro h1{font-weight:500}.stats{border:0}.grid:not(.custom){background:#fff;padding:20px;border-radius:20px}`,
 scoreboard:rows+`.arena{perspective:860px;display:grid;place-items:center;min-height:clamp(260px,34vw,425px)}
 .court{width:76%;aspect-ratio:1.42;transform:rotateX(45deg) rotateZ(-27deg);transform-style:preserve-3d;background:linear-gradient(90deg,transparent 49.6%,white 50%,transparent 50.4%),#167649;position:relative;box-shadow:0 0 0 12px #167649,0 0 0 30px #085536,0 50px 50px #061c15;border:3px solid white}
 .court:before{content:"";position:absolute;inset:12% 20%;border:2px solid white;background:linear-gradient(transparent 49%,white 50%,transparent 51%)}
 .court i{position:absolute;top:10%;left:10%;width:12%;aspect-ratio:1;background:radial-gradient(circle at 30% 18%,white,#ddff21 38%,#609208 88%);border-radius:50%;animation:rally 2s infinite ease-in-out alternate}
 @keyframes rally{0%{transform:translate3d(0,0,0)}50%{transform:translate3d(280%,180%,90px)}100%{transform:translate3d(600%,350%,0)}}
 h1{font:italic 1000 clamp(38px,5vw,82px)/.95 Arial;text-transform:uppercase;color:var(--accent)}.stats>div{background:var(--accent);color:#173629;padding:14px}.stats .mute{color:inherit}.stat-num{font:900 36px Arial}`,
 storyboard:`.strip{display:flex;gap:0;overflow:hidden;padding:20px 0;background:repeating-linear-gradient(90deg,#131313 0 12px,#ded4ba 12px 23px,#131313 23px 32px);transform:rotate(-2deg);margin:52px auto}
 .film{display:flex;flex:none;animation:crawl 32s linear infinite}.strip:hover .film{animation-play-state:paused}
 .film b{display:flex;align-items:end;padding:22px;width:clamp(200px,27vw,390px);height:clamp(145px,19vw,265px);font:italic 28px Georgia;border:5px solid #111;color:#fff;text-shadow:0 1px 6px #000}
 .intro h1{font-size:clamp(42px,8vw,108px);font-weight:450;max-width:none}.intro .lead{border-left:2px solid var(--accent);padding-left:20px}.grid:not(.custom) .repo-card{border:0;border-top:1px solid var(--fg);border-radius:0;padding-inline:0}
 .grid:not(.custom) .repo-card:before{content:"SC. " counter(number,decimal-leading-zero)}`
};
export function exhibitionStyles(slug:string){
 return Object.hasOwn(styles,slug)?common+styles[slug]:roomStyles(slug);
}

export function landscape(){
 const peaks=repeat(6,i=>{
   const path=repeat(121,j=>{
     const h=80+i*45+Math.sin(j*.14+i)*40+Math.cos(j*.23+i)*23+Math.sin(j*.8)*6+Math.cos(j*3)*4;
     return `L${j*10} ${Math.round(h)}`;
   });
   return `<path fill="${["#908198","#746c85","#4f526d","#363e5c","#1b2c43","#091524"][i]}" d="M0 390${path}V400H0Z"/>`;
 });
 return `<svg viewBox="0 0 1200 390" aria-hidden="true"><circle cx="842" cy="75" r="64" fill="#fff4cf"/>${peaks}<g class="mist">${repeat(11,i=>`<path d="M${230+i*21} ${70+Math.round(Math.cos(i)*15)}q6 -3 10 1q5 -6 12 -6" stroke="#162137" stroke-width="2" fill="none"/>`)}</g></svg>`;
}
export function exhibitionPage(slug:string,p:ProfileData,intro:string,stats:string,work:string,langs:string,hide:boolean){
 const user=esc(p.login),initials=esc(p.name.split(/\s+/).slice(0,2).map(x=>x.charAt(0)).join(""));
 const names=p.repos.map(r=>esc(truncate(r.name,18)));
 const art=(markup:string,cls:string)=>hide?"":`<div class="artwork ${cls}" aria-hidden="true">${markup}</div>`;
 const duo=(left:string,right:string)=>`<div class="duo">${left}${right}</div>`;
 const film=names.slice(0,6).map((name,i)=>`<b style="background:${[
 "radial-gradient(circle at 65% 36%,#ffa75c 0 10%,transparent 11%),linear-gradient(160deg,#171735,#a14032 60%,#161516 61%)",
 "repeating-linear-gradient(66deg,#19223c 0 24px,#216364 25px 42px,#f3d498 43px 44px)",
 "radial-gradient(ellipse at 10% 60%,#103a37,#060c13 60%,#c4925a)",
 "linear-gradient(120deg,#370b06,#bd2204 50%,#170e0a 50%)",
 "repeating-radial-gradient(circle at 99% 95%,#144063 0 11px,#677984 12px 15px)",
 "linear-gradient(25deg,#191e28 50%,#ae8970 50%,#17212a)"
 ][i]}">${name}</b>`).join("");
 const panels=(type:"ring"|"hall"|"box")=>p.repos.slice(0,type==="box"?12:8).map((r,i)=>{
   const image=[
    "radial-gradient(ellipse at 45% 32%,#ff896d,transparent 39%),linear-gradient(30deg,#0b1132,#ac406b)",
    "repeating-linear-gradient(-36deg,#2a3652 0 14px,#898fac 15px 30px)",
    "radial-gradient(circle at 50% 28%,#ffb06e 0 17%,transparent 18%),linear-gradient(145deg,#484573,#9a557b 55%,#181933 56%)",
    "repeating-radial-gradient(ellipse at bottom,#191518 0 6px,#ae7334 7px 9px)",
    "linear-gradient(35deg,#08272d 36%,#58868a 37%,#e2ecde)",
    "radial-gradient(ellipse at 90% 100%,#0e0c21 40%,#9b141c 46%,#ff7a41 51%,#300818 67%)",
    "repeating-linear-gradient(77deg,#030719 0 14px,#492e9a 15px 20px)",
    "linear-gradient(165deg,#103967,#9aceff 30%,#233755 32%,#091831)"
   ][i];
   const side=i%2?"right":"left",depth=Math.floor(i/2);
   const geometry=type==="ring"?`transform:rotateY(${i*360/Math.min(8,p.repos.length)}deg) translateZ(clamp(98px,18vw,240px))`:`${side}:${depth*9}%;transform:scale(${1-depth*.23}) rotateY(${i%2?-53:53}deg);z-index:${4-depth}`;
   return `<a target="_blank" rel="noreferrer" href="${esc(r.url)}" title="${esc(r.name)}" style="${type==="box"?"":"background:"+image+";"+geometry}">${type==="box"?String(i+1).padStart(2,"0"):esc(truncate(r.name,14))}</a>`;
 }).join("");
 switch(slug){
 case "print-ring":return (hide||!names.length?"":`<div class="orbit"><div class="carousel">${panels("ring")}</div><label><input type="checkbox"> Pause gallery</label></div>`)+intro+work+stats+langs;
 case "stacking-cards":return intro+work+stats+langs;
 case "long-hall":return (hide||!names.length?"":`<div class="hall"><b>@${user}</b>${panels("hall")}</div>`)+intro+work+langs+stats;
 case "dockyard":return (hide||!names.length?"":`<div class="sea"><div class="ship">${panels("box")}</div></div>`)+intro+work+stats+langs;
 case "redline":return art(`<strong>OPEN<br/>SOURCE</strong><div class="product"><div class="tin"><small>${user}</small><b>${initials}.</b><small>GitHub / 01</small></div></div>`,"billboard")+intro+work+stats+langs;
 case "blue-hour":return `<div class="scenic">${hide?"":landscape()}${intro}</div>`+work+langs+stats;
 case "runout":return duo(art(`<div class="disc"></div><div class="cover"><b>${esc(truncate(p.name,19))}</b><i></i></div>`,"record"),intro)+work+langs+stats;
 case "tabloid":return art("The Daily Commit","mast")+stats+intro+work+langs;
 case "cube-vault":return duo(intro,art(`<div class="box">${repeat(6,i=>`<span style="transform:${i<4?"rotateY("+90*i+"deg)":"rotateX("+(i===4?90:-90)+"deg)"} translateZ(calc(var(--size)/2))"><b>0${i+1}</b>${names[i]||initials}</span>`)}</div>`,"vault"))+langs+work+stats;
 case "cobalt-desk":return `<div class="window"><b>● ● ●　 /${user}/profile.txt</b>${intro}</div>`+work+stats+langs;
 case "folio-spines":return (hide||!names.length?"":`<div class="shelf">${p.repos.slice(0,8).map((r,i)=>`<a href="${esc(r.url)}" target="_blank" rel="noreferrer" style="height:${70+i*17%30}%;background:${["#893423","#19352f","#143663","#774014","#493155"][i%5]}">${esc(truncate(r.name,12))}</a>`).join("")}</div>`)+intro+langs+work+stats;
 case "railway":return duo(art("<i></i><i></i><i></i>","clock"),intro)+stats+work+langs;
 case "orchid":return duo(intro,art(repeat(18,i=>`<i style="--a:${i*20}deg"></i>`),"flower"))+work+stats+langs;
 case "press-pass":return duo(art(`<b>${initials}</b>@${user}`,"pass"),intro)+langs+stats+work;
 case "scoreboard":return duo(intro,art('<div class="court"><i></i></div>',"arena"))+stats+work+langs;
 case "storyboard":return intro+(film?art(`<div class="film">${film+film}</div>`,"strip"):"")+work+langs+stats;
 }
}
