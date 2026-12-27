"use client"
import {useState} from "react";
import {Download} from "lucide-react";

// Work only on detached copies of our own image responses. Nothing gets
// inserted into the page. A fixed timeline keeps slow devices in sync.
function sample(svg:Document,time:number){
 const frame=svg.cloneNode(true) as Document;
 for(const node of frame.querySelectorAll("animate,animateTransform")){
  const attr=(key:string)=>node.getAttribute(key)||"";
  const values=(attr("values")||attr("from")+";"+attr("to")).split(";").map(x=>x.trim().split(/[ ,]+/).map(Number));
  const length=parseFloat(attr("dur"))||4;
  const elapsed=(time-(parseFloat(attr("begin"))||0))/length;
  const t=((elapsed%1+1)%1)*(values.length-1),i=Math.floor(t);
  if(values[i+1]&&values.flat().every(Number.isFinite)){
   const v=values[i].map((x,j)=>x+(values[i+1][j]-x)*(t-i)).join(" ");
   if(node.localName==="animateTransform"&&["rotate","translate","scale"].includes(attr("type")))node.parentElement?.setAttribute("transform",attr("type")+"("+v+")");
   else if(["opacity","x","y","width","height","r","cx","cy"].includes(attr("attributeName")))node.parentElement?.setAttribute(attr("attributeName"),v);
  }
  node.remove();
 }
 const css=frame.createElementNS("http://www.w3.org/2000/svg","style");
 css.textContent="*{animation-play-state:paused!important;animation-delay:-"+time+"s!important}";
 frame.documentElement.appendChild(css);
 for(const el of frame.querySelectorAll<SVGElement>("[style]")){
  if(el.style.animationDelay)el.style.setProperty("animation-delay",((parseFloat(el.style.animationDelay)||0)-time)+"s","important");
 }
 return new XMLSerializer().serializeToString(frame);
}

export function GifButton({path}:{path:string}){
 const [progress,set]=useState(0),[message,note]=useState("");
 async function save(){
  set(1);note("");
  try{
   if(!/^\/api\/(skin|widget)\/[\w-]+\/[\w-]+\.svg\?/.test(path))throw Error();
   const {GIFEncoder,quantize,applyPalette}=await import("gifenc");
   const response=await fetch(path,{redirect:"error"});
   if(!response.ok||!response.headers.get("content-type")?.includes("image/svg+xml"))throw Error();
   const svg=new DOMParser().parseFromString(await response.text(),"image/svg+xml");
   if(svg.documentElement.localName!=="svg"||svg.querySelector("script,foreignObject,parsererror"))throw Error();
   const size=svg.documentElement.getAttribute("viewBox")?.split(/[ ,]+/).map(Number);
   if(!size?.[2]||!size[3])throw Error();
   const canvas=document.createElement("canvas");
   const width=canvas.width=Math.min(size[2],700),height=canvas.height=Math.round(width*size[3]/size[2]);
   if(height>680||height<1)throw Error();
   const ctx=canvas.getContext("2d",{willReadFrequently:true});
   if(!ctx)throw Error();
   const gif=GIFEncoder();
   const snake=path.includes("/snake/"),frames=snake?75:40;
   const duration=snake?15:parseFloat(svg.querySelector("animateTransform,animate")?.getAttribute("dur")||"")||4;
   for(let i=0;i<frames;i++){
    const blob=new Blob([sample(svg,i*duration/frames)],{type:"image/svg+xml"});
    const url=URL.createObjectURL(blob);
    try{
     const img=new Image();img.src=url;await img.decode();
     ctx.fillStyle="#10131b";ctx.fillRect(0,0,width,height);ctx.drawImage(img,0,0,width,height);
     const data=ctx.getImageData(0,0,width,height).data;
     const palette=quantize(data,128);
     gif.writeFrame(applyPalette(data,palette),width,height,{palette,delay:snake?200:110,repeat:0});
    }finally{URL.revokeObjectURL(url)}
    set(Math.round(100*(i+1)/frames));await new Promise(resolve=>setTimeout(resolve,0));
   }
   gif.finish();
   const link=document.createElement("a");
   link.href=URL.createObjectURL(new Blob([new Uint8Array(gif.bytes())],{type:"image/gif"}));
   link.download=path.split("/")[3]+".gif";link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),15000);
   note("GIF saved with current data. Copy the live version for updates.");
  }catch{note("GIF unavailable. Try again or copy the live version.")}finally{set(0)}
 }
 return <><button className="btn-secondary" type="button" disabled={!!progress} title="Share a snapshot with current data" onClick={save}><Download size={15}/>{progress?progress+"%":"Download GIF"}</button>{message&&<small role="status">{message}</small>}</>
}
