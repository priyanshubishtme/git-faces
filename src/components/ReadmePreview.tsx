"use client"
import MarkdownIt from "markdown-it"
import sanitize from "sanitize-html"
import {useDeferredValue,useMemo} from "react"
import "github-markdown-css/github-markdown-dark.css"

const parser=new MarkdownIt({html:true,linkify:false})
function preview(markdown:string){
 const origin=location.origin
 function validImage(src=""){
   try{
     const u=new URL(src)
     return (u.origin===origin&&/^\/api\/(widget|skin)\/[\w-]+\/[\w-]+\.svg$/.test(u.pathname))||
     (u.protocol==="https:"&&["skillicons.dev","img.shields.io"].includes(u.hostname))
   }catch{return false}
 }
 return sanitize(parser.render(markdown),{
 allowedTags:[...sanitize.defaults.allowedTags,"img","picture","source","details","summary","del","kbd"],
 allowedAttributes:{a:["href","target","rel"],img:["src","alt","width","height"],source:["srcset","media"],p:["align"],div:["align"],th:["align"],td:["align"],code:["class"]},
 allowProtocolRelative:false,
 allowedSchemes:["http","https","mailto"],
 transformTags:{
 a:(_,attrs)=>({tagName:"a",attribs:{href:/^https?:\/\//.test(attrs.href||"")?attrs.href:"",target:"_blank",rel:"noreferrer"}}),
 img:(_,attrs)=>validImage(attrs.src)?{tagName:"img",attribs:attrs}:{tagName:"em",attribs:{},text:attrs.alt||"External image"},
 source:(_,attrs)=>validImage(attrs.srcset)&&!/[\s,]/.test(attrs.srcset)?{tagName:"source",attribs:attrs}:{tagName:"span",attribs:{}}
 }
 })
}
export function ReadmePreview({markdown}:{markdown:string}){
 const text=useDeferredValue(markdown)
 const html=useMemo(()=>typeof window==="undefined"?"":preview(text),[text])
 return <article className="markdown-body" dangerouslySetInnerHTML={{__html:html}}/>
}
