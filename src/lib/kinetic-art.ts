// Parametric artwork shared by standalone GitHub images and script-free portfolio exports.
// Each study is drawn around (0,0) within a 300-unit square.
export const studies = [
  "Helix","Lagoon","Caldera","Arcade","Solstice","Ribbon","Beacon","Petal","Facet","Gyroscope","Glacier",
  "Vinyl","Trellis","Sail","Fresco","Sprout","Pendulum","Eclipse","Circuitry"
] as const;

export function sculpture(index:number, variant:number, ink:string, accent:string, base:string) {
  const n=(v:number)=>+v.toFixed(2);
  const draw=(count:number, fn:(i:number,t:number)=>string)=>Array.from({length:count},(_,i)=>fn(i,i/(count-1))).join("");
  const v=variant;
  const metal="url(#gf-metal)";
  const edge="url(#gf-edge)";
  const ring=(rx:number,ry:number,a:number,w:number,x=0,y=0)=>`<ellipse rx="${n(rx)}" ry="${n(ry)}" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="none" stroke="${edge}" stroke-width="${w}"/>`;
  const orb=(x:number,y:number,r:number)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#gf-orb)"/>`;
  const tile=(x:number,y:number,w:number,h:number,r:number,a:number)=>`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${r}" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="${metal}" stroke="${ink}" stroke-width=".45"/>`;
  const theta=(t:number)=>t*Math.PI*(2+v%3)+v;
  function form(){
    switch(index){
      case 0:return draw(38,(_,t)=>ring(64,20+v,theta(t)*37,2,48*Math.sin(theta(t)),150*t-75));
      case 1:return draw(30,(_,t)=>ring(112-52*t,34-15*t,-13+v*5,2,20*Math.sin(6*t),78-138*t))+orb(8,-73,32);
      case 2:return draw(23,(_,t)=>`<path d="M-125 ${34+80*t} Q-80 ${-90+115*t} -25 ${-15+88*t} T125 ${-42+108*t} L125 118H-125Z" fill="${base}" stroke="${edge}" stroke-width="2"/>`);
      case 3:return draw(14,(_,t)=>tile(-65+t*130,42-80*t,110,148,12+v*5,-27+40*t))+orb(58,-60,34);
      case 4:return draw(44,(i,t)=>`<g transform="rotate(${n(i*360/44)})">${tile(0,-91,6,Math.round(45+30*Math.sin(theta(t)*3)),3,v*5)}</g>`)+orb(0,0,48);
      case 5:return draw(32,(i,t)=>`<path d="M-126 ${i*2-35} C-38 ${-260+4*i} 18 ${250-i*4} 126 ${i*2-35}" fill="none" opacity="${n(.4+t*.6)}" stroke="${edge}" stroke-width="2.8"/>`);
      case 6:return draw(9,(i,t)=>tile(0,96-19*i,Math.round(168-120*t),24,12,Math.sin(t*5)*10))+orb(0,-94,28);
      case 7:return draw(16,(i,t)=>`<path transform="rotate(${22.5*i})" d="M0 0 Q-80 -80 0 -128 Q${35+30*t} -65 0 0" fill="${metal}" stroke="${ink}" stroke-width=".55"/>`)+orb(0,0,24);
      case 8:return draw(6,i=>`<path d="M0 0 L-66 -113 L66 -113 Z" transform="rotate(${60*i})" fill="${metal}" stroke="${base}" stroke-width="2"/>`)+orb(0,0,45);
      case 9:return orb(0,0,49)+draw(7,(i,t)=>ring(127,36+t*45,26*i,5))+orb(-90,65,15);
      case 10:return draw(11,(i,t)=>tile(-94+i*19,18*Math.sin(theta(t)),25,Math.round(54+152*Math.sin(Math.PI*t)),5,14));
      case 11:return draw(28,i=>ring(128-3*i,128-3*i,0,1.6))+orb(0,0,41)+orb(0,0,7);
      case 12:return draw(5,i=>draw(5,j=>tile(i*47-94,j*47-94,36,36,6,(i+j)*12)));
      case 13:return draw(18,(i,t)=>`<path d="M-105 108 Q${-135+i*12} -36 ${10+90*t} -124 L${116-6*i} 95Z" fill="${metal}" stroke="${ink}" stroke-width=".65"/>`);
      case 14:return draw(13,(i,t)=>ring(128-i*7,120-i*7,i*6,5,0,45*t))+orb(0,39,26);
      case 15:return draw(10,i=>tile((i%2?1:-1)*34,104-22*i,92-4*i,25,13,i%2?-32:32))+orb(0,-112,19);
      case 16:return draw(9,i=>`<g transform="rotate(${(i-4)*10} 0 -105)"><path d="M0 -105V76" stroke="${ink}"/>${orb(0,76,15)}</g>`);
      case 17:return orb(-20,0,108)+`<circle cx="25" cy="-15" r="100" fill="${base}"/>`+ring(132,39,-28,3)+orb(87,-67,14);
      default:return draw(15,(i,t)=>`<path d="M-115 ${110-i*12}h${i*6+24}l72 -72h${134-i*6}" fill="none" stroke="${edge}" stroke-width="3"/>${orb(98,38-t*168,4)}`);
    }
  }
  return `<defs>
  <linearGradient id="gf-metal" x2="1" y2="1"><stop stop-color="${ink}"/><stop offset=".33" stop-color="${accent}"/><stop offset=".8" stop-color="${base}"/><stop offset="1" stop-color="${accent}"/></linearGradient>
  <linearGradient id="gf-edge" x2=".8" y2="1"><stop stop-color="${accent}"/><stop offset=".48" stop-color="${ink}"/><stop offset="1" stop-color="${accent}"/></linearGradient>
  <radialGradient id="gf-orb" cx=".32" cy=".2" r=".83"><stop stop-color="${ink}"/><stop offset=".5" stop-color="${accent}"/><stop offset=".94" stop-color="${base}"/><stop offset="1" stop-color="${ink}"/></radialGradient>
  </defs><g transform="rotate(${[0,-14,20,8,-30,38][v]})">${form()}</g>`;
}
