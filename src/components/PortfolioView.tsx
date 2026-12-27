"use client"
import Link from "next/link"
import {useProfileName} from "./useProfileName"
import {Monitor,Tablet,Smartphone} from "lucide-react"
import {useEffect,useRef,useState} from "react"
import {LiveProfile} from "./LiveProfile"
import {buildStaticPortfolioHtml} from "@/lib/portfolio-generator"

export function FullSite({html}:{html:string}){
 const modal=useRef<HTMLDialogElement>(null)
 return <><button className="fullSite" type="button" onClick={()=>modal.current?.showModal()}>Full website ↗</button>
 <dialog className="siteDialog" ref={modal}>
 <div><strong>Website preview</strong><button onClick={()=>modal.current?.close()}>Close ✕</button></div>
 <iframe sandbox="allow-popups allow-popups-to-escape-sandbox" title="Full website" srcDoc={html}/>
 </dialog></>
}
// The sandbox permits measuring the generated HTML but never executing scripts.
export function SiteFrame({html,title,className}:{html:string;title:string;className?:string}){
 const frame=useRef<HTMLIFrameElement>(null)
 useEffect(()=>{
  const el=frame.current
  if(!el)return
  let observer:ResizeObserver|undefined
  function attach(){
   observer?.disconnect()
   const body=el?.contentDocument?.body
   if(!body||!el)return
   const size=()=>{el.style.height=Math.ceil(body.getBoundingClientRect().height+2)+"px"}
   observer=new ResizeObserver(size)
   observer.observe(body)
   size()
  }
  el.addEventListener("load",attach)
  attach()
  return ()=>{observer?.disconnect();el.removeEventListener("load",attach)}
 },[html])
 return <iframe ref={frame} sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" title={title} srcDoc={html} className={className}/>
}
export function PortfolioView({slug,username}:{slug:string;username:string}){
 const saved=useProfileName()
 const [device,setDevice]=useState("Desktop")
 return <LiveProfile mini username={username||saved||"octocat"}>{profile=>{
 const html=buildStaticPortfolioHtml({slug,profile})
 return <div className="siteView" data-size={device}><div><span>Design preview · @{profile.login}</span><div role="group" aria-label="Preview width" className="viewSizes">
 {Object.entries({Desktop:Monitor,Tablet,Phone:Smartphone}).map(([name,Icon])=><button type="button" key={name} title={name} aria-label={name} aria-pressed={device===name} onClick={()=>setDevice(name)}><Icon size={17}/></button>)}
 </div><div className="applyPortfolio"><FullSite html={html}/><Link className="btn-primary" href={"/portfolio/builder?template="+encodeURIComponent(slug)+"&u="+encodeURIComponent(username||saved)}>Use template →</Link></div></div>
 <SiteFrame title="Website preview" html={html}/></div>
 }}</LiveProfile>
}
