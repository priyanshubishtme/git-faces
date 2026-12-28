"use client"
import {useEffect,useRef,useState} from "react"
import {svgOrigin} from "@/lib/portable"

// Retry the same artwork and handle on the standalone image host.
export function DesignThumbnail({src}:{src:string}){
  return <Thumbnail key={src} src={src}/>
}
function Thumbnail({src}:{src:string}){
  const [attempt,retry]=useState(0)
  const ref=useRef<HTMLImageElement>(null)
  useEffect(()=>{
    const image=ref.current
    if(image?.complete&&!image.naturalWidth)retry(1)
  },[])
  if(attempt>1)return <span className="unavailableArt">Preview unavailable</span>
  return <img ref={ref} alt="" loading="lazy" decoding="async" src={attempt?svgOrigin+src:src} onError={()=>retry(attempt+1)}/>
}
