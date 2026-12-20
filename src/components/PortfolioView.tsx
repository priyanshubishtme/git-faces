"use client"
import Link from "next/link"
import {useRef} from "react"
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
export function PortfolioView({slug,username}:{slug:string;username:string}){
 return <LiveProfile username={username}>{profile=>{
 const html=buildStaticPortfolioHtml({slug,profile})
 return <div className="siteView"><div><span>Design preview · @{profile.login}</span><div className="applyPortfolio"><FullSite html={html}/><Link className="btn-primary" href={"/portfolio/builder?template="+encodeURIComponent(slug)+"&u="+encodeURIComponent(profile.login)}>Use template →</Link></div></div>
 <iframe sandbox="allow-popups allow-popups-to-escape-sandbox" title="Website preview" srcDoc={html}/></div>
 }}</LiveProfile>
}
