"use client"
import {useEffect,useRef} from "react"
import {Download} from "lucide-react"
import type {ProfileData} from "@/lib/types"

export function WrappedPoster({profile:p}:{profile:ProfileData}){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const ctx=canvas.current?.getContext("2d")
    if(!ctx)return
    const c=ctx
    function text(value:string,x:number,y:number,size:number,color="#faf6ef",limit=1050){
      c.font="bold "+size+"px Arial"
      c.fillStyle=color
      c.fillText(value,x,y,limit)
    }
    const gradient=c.createLinearGradient(0,0,1200,740)
    gradient.addColorStop(0,"#121319")
    gradient.addColorStop(1,"#302035")
    c.fillStyle=gradient
    c.fillRect(0,0,1200,740)
    const accent="#ff9764"
    const {days,total,activeDays,bestStreak}=p.contributions
    text("GITHUB WRAPPED    /    @"+p.login,65,75,26,accent,850)
    text("GitFaces",995,75,30)
    text(p.name||p.login,60,181,86)
    text(days.length?days[0].date+"   —   "+days[days.length-1].date:"Contribution history",65,234,24,"#dad3ea")
    const peak=Math.max(1,...days.map(d=>d.count))
    const offset=days.length?new Date(days[0].date+"T00:00:00Z").getUTCDay():0
    const step=Math.min(20,1070/Math.ceil((offset+days.length)/7))
    days.forEach(({count},i)=>{
      const pos=i+offset
      c.fillStyle=count?"hsl("+(20+20*count/peak)+" 98% "+(42+35*Math.sqrt(count/peak))+"%)":"#43394b"
      c.fillRect(65+Math.floor(pos/7)*step,280+(pos%7)*20,step-4,16)
    })
    ;[["Contributions",total],["Active days",activeDays],["Best streak",bestStreak+"d"],["Stars earned",p.totalStars]].forEach(([label,n],i)=>{
      text(String(n),65+275*i,533,58,i===0?accent:"#fff",245)
      text(String(label),65+275*i,577,24,"#ddd3ec")
    })
    c.fillStyle="#655168"
    c.fillRect(65,622,1060,2)
    text(p.languages.slice(0,4).map(l=>l.name).join("    /    ")||"Public projects",65,687,26,accent,740)
    text(p.publicRepos+" public repos",900,687,25,"#fff",230)
  },[p])
  function download(){
    if(!canvas.current)return
    const a=document.createElement("a")
    a.href=canvas.current.toDataURL("image/png")
    a.download=p.login+"-github-wrapped.png"
    a.click()
  }
  return <section className="grid gap-4">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <strong>@{p.login}</strong>
      <button className="btn-primary" onClick={download}><Download size={16}/>Download PNG</button>
    </div>
    <canvas ref={canvas} width={1200} height={740} className="w-full rounded-2xl" role="img" aria-label={p.login+" GitHub Wrapped · "+p.contributions.total+" contributions"}/>
  </section>
}
