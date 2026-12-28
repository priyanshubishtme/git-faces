"use client"
import {exportCode,svgOrigin} from "@/lib/portable"
import {workflowDiagram} from "@/lib/projects"
import MarkdownIt from "markdown-it"
import sanitize from "sanitize-html"
import {memo,useDeferredValue,useMemo} from "react"
import "github-markdown-css/github-markdown-dark.css"

const parser=new MarkdownIt({html:true,linkify:false})
function preview(markdown:string){
 const origin=location.origin
 function validImage(src=""){
   try{
     const u=new URL(src)
     return ((u.origin===origin||u.origin===svgOrigin)&&/^\/api\/(widget|skin)\/[\w-]+\/[\w-]+\.svg$/.test(u.pathname))||
     (u.protocol==="https:"&&["skillicons.dev","img.shields.io"].includes(u.hostname))
   }catch{return false}
 }
 const diagram=workflowDiagram().split("\n\n")[1]
 const visual='<div class="shipFlow"><span>Branch</span> → <span>Commit</span> → <span>Pull request</span> → <span>Review</span> → <span>Merge</span></div>'
 return sanitize(parser.render(markdown.replaceAll(diagram,visual)),{
 allowedTags:[...sanitize.defaults.allowedTags,"img","picture","source","details","summary","del","kbd"],
 allowedAttributes:{a:["href","target","rel"],img:["src","alt","width","height","decoding","loading"],source:["srcset","media"],p:["align"],div:["align","class"],th:["align"],td:["align","width","colspan"],code:["class"]},
 allowProtocolRelative:false,
 allowedClasses:{div:["shipFlow"]},
 allowedSchemes:["http","https","mailto"],
 transformTags:{
 a:(_,attrs)=>({tagName:"a",attribs:{href:/^(?:https?:\/\/|mailto:)/.test(attrs.href||"")?attrs.href:"",target:"_blank",rel:"noreferrer"}}),
 img:(_,attrs)=>validImage(attrs.src)?{tagName:"img",attribs:{...attrs,decoding:"async"}}:{tagName:"em",attribs:{},text:attrs.alt||"External image"},
 source:(_,attrs)=>validImage(attrs.srcset)&&!/[\s,]/.test(attrs.srcset)?{tagName:"source",attribs:attrs}:{tagName:"span",attribs:{}}
 }
 })
}
export const ReadmePreview=memo(function ReadmePreview({markdown}:{markdown:string}){
 const text=useDeferredValue(markdown)
 const html=useMemo(()=>typeof window==="undefined"?"":preview(exportCode(text,location.origin)),[text])
 return <article className="markdown-body" onErrorCapture={event=>{
  const image=event.target
  if(!(image instanceof HTMLImageElement)||location.origin===svgOrigin)return
  const src=image.currentSrc||image.src
  if(!src.startsWith(svgOrigin+"/api/")||image.dataset.retried)return
  image.dataset.retried="true"
  image.closest("picture")?.querySelectorAll("source").forEach(source=>source.remove())
  image.src=src.slice(svgOrigin.length)
 }} dangerouslySetInnerHTML={{__html:html}}/>
})
