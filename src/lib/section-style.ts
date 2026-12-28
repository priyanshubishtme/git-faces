import {escapeXml} from "./utils.ts"

export type SectionStyle = {
  align?: "left" | "center" | "right"
  title?: string
  caption?: string
  width?: number
}

export function formatSection(source:string, style:SectionStyle|undefined, id:string){
  if(!style || !source.trim())return source
  const {align,width}=style
  let body=source
  // Keep the body as Markdown between blank lines so GitHub still parses tables and fences.
  if(id!=="imported" && id!=="note"){
    if(align) body=body.replace(/<p align="(?:left|center|right)">/g,'<p align="'+align+'">')
    if(width) body=body.replace(/<img(?: width="[^"]*")? /,'<img width="'+width+'%" ')
  }
  const title=style.title?.trim()
  const caption=style.caption?.trim()
  if(title){
    const heading="<h3>"+escapeXml(title)+"</h3>"
    if(id==="repos"||id==="focus")
      body=body.replace(/^### .+$/m,()=>heading)
    else if(body.startsWith("### ")&&id!=="note"&&id!=="imported")
      body=body.replace(/^### .+/,()=>heading)
    else body=heading+"\n\n"+body
  }
  if(caption)body+="\n\n<p><em>"+escapeXml(caption)+"</em></p>"
  return align?'<div align="'+align+'">\n\n'+body+'\n\n</div>':body
}
