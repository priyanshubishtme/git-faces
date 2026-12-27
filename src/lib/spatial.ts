import {escapeXml} from "./utils.ts";

// Units are hundredths of the stage width. The exported scene needs no WebGL,
// CDN or script permissions and the same camera works in sandboxed previews.
export const spatialStyles=`
.scene.depth{display:block;container-type:inline-size;background:radial-gradient(ellipse at 53% 22%,color-mix(in srgb,var(--accent) 24%,var(--bg)),var(--bg) 78%);border-radius:18px;max-height:none}
.volume{position:relative;width:100%;height:min(92cqw,73vh);min-height:190px;perspective:min(170cqw,145vh);font-size:clamp(2px,1cqw,.82vh)}
.volume:after{content:"";position:absolute;inset:83% 16% 3%;background:radial-gradient(ellipse,#0005,transparent 68%);filter:blur(5px);z-index:-1}
.volume .part,.volume .face{position:absolute;top:50%;left:50%;display:grid;place-items:center;font:inherit;line-height:1;transform-style:preserve-3d}
.volume .face{border:1px solid #ffffff40;backface-visibility:visible;background:linear-gradient(124deg,#fff5,transparent 31%,#0003 78%,#fff2),var(--material);color:var(--bg)}
.volume .face strong{font:800 6em/1 system-ui;letter-spacing:-.05em}
.volume .edge{border:1.25em solid var(--material);border-radius:50%;background:none;box-shadow:0 0 0 .16em #fff7,inset 0 0 0 .18em #0003}
.volume .lens{border-radius:50%;background:radial-gradient(circle at 28% 20%,#fff 0,#fff6 12%,transparent 39%,#0005 89%),var(--material)}
.volume .camera{transform:rotateX(var(--pitch)) rotateY(var(--yaw));animation:pan3 10s ease-in-out infinite alternate;transition:rotate 1s ease}
.volume:hover .camera{rotate:1 1 0 16deg;animation-play-state:paused}
.volume .motor{animation:spin3 24s linear infinite}.volume .rotor{animation:blade3 8s linear infinite}
.volume .float{animation:lift3 3.5s ease-in-out infinite alternate}
@keyframes pan3{to{transform:rotateX(calc(var(--pitch) + 13deg)) rotateY(calc(var(--yaw) + 52deg))}}
@keyframes spin3{to{transform:rotateY(360deg)}}@keyframes blade3{to{transform:rotateZ(360deg)}}@keyframes lift3{to{translate:0 -3em 2em}}
@media(max-width:599px){.volume{height:82cqw}}
`;
const many=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const at=(x:number,y:number,z:number)=>`translate3d(${x}em,${y}em,${z}em)`;
const group=(pose:string,body:string,cls="")=>`<div class="part ${cls}" style="transform:${pose}">${body}</div>`;
const move=(body:string,mode="float",phase=0)=>`<div class="part ${mode}" style="animation-delay:-${phase}s">${body}</div>`;
const gold="var(--accent)",ink="var(--fg)",base="var(--bg)";
const face=(width:number,height:number,pose:string,material:string,cls="",label="")=>
 `<i class="face ${cls}" style="--material:${material};width:${width}em;height:${height}em;transform:translate(-50%,-50%) ${pose}">${label?"<strong>"+escapeXml(label)+"</strong>":""}</i>`;
function block(w:number,h:number,d:number,color=gold,label=""){
 const side=`color-mix(in srgb,${color} 75%,#080916)`;
 return face(w,h,at(0,0,d/2),color,"",label)+face(w,h,at(0,0,-d/2)+" rotateY(180deg)",color)+
 [-1,1].map(k=>face(d,h,at(k*w/2,0,0)+" rotateY(90deg)",side)+face(w,d,at(0,k*h/2,0)+" rotateX(90deg)",k===1?side:color)).join("");
}
const ring=(d:number,t:string,c=gold)=>face(d,d,t,c,"edge");
const ball=(d:number,t:string,c=gold)=>face(d,d,t,c,"lens");
const plate=(w:number,h:number,d:number,x:number,y:number,z:number,color:string)=>group(at(x,y,z),block(w,h,d,color));
const frame=(s:number,c:string)=>[-1,1].map(j=>plate(s,2,2,0,j*s/2,0,c)+plate(2,s,2,j*s/2,0,0,c)).join("");
export function sculpture(slug:string,user:string){
 let pitch=-19,yaw=-25,model="";
 const mark=user.slice(0,2).toUpperCase();
 switch(slug){
 case "wind-estate":
  model=plate(57,2,43,0,22,0,ink)+many(3,i=>group(at((i-1)*19,-3,i===1?-13:10),
   plate(1.4,31,1.4,0,9,0,gold)+group(at(0,-7,2),move(many(3,j=>group("rotateZ("+j*120+"deg) "+at(0,-7,0),block(1.8,14,.8,base))),"rotor",i)+ball(4,at(0,0,1),gold))));
  break;
 case "opal-gallery":
  model=plate(33,7,33,0,26,0,ink)+move(many(28,i=>ring(37,"rotateY("+i*6+"deg) "+at(0,0,8),i%5?gold:ink)));break;
 case "chrome-loop":
  pitch=27;model=move(many(40,i=>ring(22,"rotateZ("+i*9+"deg) "+at(21,0,0)+" rotateX(90deg)",i%6?ink:gold)),"motor");break;
 case "tower-block":
  model=many(7,i=>group(at(0,23-i*7,0)+" rotateY("+i*7+"deg)",move(block(36,2,31,i===4?gold:ink),"float",i*.5)));break;
 case "kiln-studio":
  model=many(28,i=>ball(32+10*Math.cos(i*.26),at(0,26-i*1.9,0)+" rotateX(90deg)",i%7?gold:ink))+ring(38,at(0,-27,0)+" rotateX(90deg)",ink);break;
 case "night-shift-radio":
  model=block(59,35,17,ink)+plate(49,4,2,0,-10,10,gold)+many(6,i=>ring(5+i*2,at(-14,5,10),base))+ball(13,at(14,5,11),base)+plate(25,2,2,0,-24,0,ink)+[-12,12].map(x=>plate(2,7,2,x,-21,0,ink)).join("");break;
 case "optical-club":
  pitch=-6;model=many(14,i=>group(at(0,0,25-i*4)+" rotateZ("+i*7+"deg)",frame(42-i*1.8,i%4?ink:gold)));break;
 case "shell-study":
  model=move(many(39,i=>ring(11+i*.67,"rotateZ("+i*13+"deg) "+at(i*.33,0,i*.52-11)+" rotateX(50deg)",i%5?gold:ink)),"motor");break;
 case "turnstile":
  pitch=-37;model=block(4,32,4,ink)+move(many(4,i=>group("rotateY("+90*i+"deg) "+at(14,0,0),block(25,20,1,i%2?ink:gold))),"motor");break;
 case "watch-shop":
  pitch=-10;model=many(2,i=>group(at(i?15:-15,i?6:-6,0),move(many(14,j=>group("rotateZ("+360*j/14+"deg) "+at(0,-15,0),block(3,4,4)))+many(6,j=>group("rotateZ("+60*j+"deg)",block(3,27,2,ink)))+ring(28,"",gold)+ball(9,at(0,0,3),ink),"rotor",i)));break;
 case "key-maker":
  pitch=-32;model=plate(61,5,29,0,8,0,ink)+many(3,i=>group(at(19*i-19,0,0),move(block(16,10,18,i===2?gold:ink)+face(15,17,at(0,-5.2,0)+" rotateX(-90deg)",i===2?gold:ink,"",["⌘","⇧","K"][i]),"float",i*1.4)));break;
 case "counterweight":
  model=plate(1,15,1,0,-26,0,ink)+move(plate(56,1,1,0,-18,0,ink)+many(4,i=>group(at(i*17-25,-18,0),plate(.6,17+i*7,.6,0,8.5+i*3.5,0,ink)+group(at(0,17+i*7,0),i%2?block(9,9,9,ink):ball(14,"",gold)))),"motor");break;
 case "mirror-steps":
  model=move(many(15,i=>group("rotateY("+i*19+"deg) "+at(14,24-i*3.4,0),block(22,1.7,8,i%3?gold:ink))),"motor");break;
 case "telescope-club":
  model=move(many(10,i=>ring(51,"rotateY("+18*i+"deg)",i%3?"#8678bb":ink))+many(52,i=>ball(1+i%3,"rotateY("+i*131+"deg) rotateX("+Math.sin(i)*77+"deg) "+at(0,0,26),gold)),"motor");break;
 case "wind-chimes":
  model=ring(35,at(0,-26,0)+" rotateX(90deg)",ink)+many(9,i=>group("rotateY("+i*40+"deg) "+at(16,-26,0),plate(.5,13,.5,0,6,0,ink)+move(plate(3,29+9*Math.sin(i),3,0,28,0,gold),"float",i)));break;
 case "studio-steps":
  model=many(7,i=>group(at(i*6-18,0,19-i*6)+" rotateY("+i*9+"deg)",block(9,45-i*4,4,i%2?ink:gold)));break;
 case "labyrinth":
  pitch=-42;model=many(8,i=>group(at(0,0,0)+" rotateY("+i*19+"deg) rotateX(90deg)",frame(47-5*i,i%2?gold:ink)));break;
 case "spindle":
  model=move(many(24,i=>group("rotateY("+i*12+"deg) "+at(0,i*2-23,0),block(37,1,3,i%4?gold:ink))),"motor");break;
 case "game-token":
  pitch=-9;model=move(ball(49,at(0,0,-4),gold)+many(36,i=>face(4.4,8,"rotateZ("+i*10+"deg) "+at(0,-24,0)+" rotateX(90deg)",gold))+ball(49,at(0,0,4),ink)+ring(43,at(0,0,4.4))+face(25,18,at(0,0,4.6),gold,"",mark),"motor");break;
 case "timber-frame":
  model=move(many(6,i=>group("rotateY("+i*30+"deg) rotateZ("+i*5+"deg)",frame(42-i*2,i%2?gold:ink))),"motor");break;
 case "gold-rush":
  model=many(7,i=>group("rotateY("+i*51+"deg) "+at(11,5,0)+" rotateZ(23deg)",block(9,25+i*2,9,i%2?gold:ink)+group(at(0,-15-i,0)+" rotateZ(45deg) rotateY(45deg)",block(7,7,7))));break;
 default:return "";
 }
 return `<div class="scene depth" aria-hidden="true"><div class="volume"><div class="part camera" style="--pitch:${pitch}deg;--yaw:${yaw}deg">${model}</div></div></div>`;
}
