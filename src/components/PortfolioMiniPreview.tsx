"use client"
import {memo,useEffect,useRef,useState} from "react"
import type { PortfolioSkinMeta } from "@/lib/types";
import {LiveProfile} from "./LiveProfile"
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";

export const PortfolioMiniPreview=memo(function PortfolioMiniPreview({
  skin,
  username = "octocat",
}: {
  skin: PortfolioSkinMeta;
  username?: string;
}) {
  const [play,animate]=useState(false)
  const box=useRef<HTMLDivElement>(null)
  const [visible,show]=useState(false)
  useEffect(()=>{
    if(!box.current||typeof IntersectionObserver==="undefined"){show(true);return}
    const observer=new IntersectionObserver(([entry])=>show(entry.isIntersecting),{rootMargin:"500px"})
    observer.observe(box.current)
    return ()=>observer.disconnect()
  },[])
  return <div ref={box} style={{width:"100%",height:"100%"}} onMouseEnter={()=>animate(true)} onMouseLeave={()=>animate(false)}>{visible&&<LiveProfile username={username} mini>{profile=>(
    <iframe
      title={skin.name + " preview"}
      aria-hidden="true"
      tabIndex={-1}
      sandbox=""
      loading="lazy"
      scrolling="no"
      style={{
        width: "250%",
        height: "250%",
        transform: "scale(.4)",
        transformOrigin: "top left",
        pointerEvents: "none",
        border: 0,
      }}
      srcDoc={buildStaticPortfolioHtml({profile,slug:skin.slug}).replace("</style>",play?"</style>":"*{animation-play-state:paused!important}</style>")}
    />
  )}</LiveProfile>}</div>
})
