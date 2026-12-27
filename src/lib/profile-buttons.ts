import { z } from "zod";

export const services = {
  github: ["GitHub", "181717", "github", "GitHub username"],
  portfolio: ["Portfolio", "C4572B", "vercel", "Website URL"],
  linkedin: ["LinkedIn", "0A66C2", "linkedin", "LinkedIn username"],
  x: ["X", "141414", "x", "X handle"],
  email: ["Email", "228052", "gmail", "Email address"],
  youtube: ["YouTube", "CE1636", "youtube", "Channel handle"],
  custom: ["Website", "6744C7", "", "Website URL"],
} as const;

export const buttonConfig = z.strictObject({
  kind:z.enum(Object.keys(services) as [keyof typeof services,...(keyof typeof services)[]]),
  title:z.string().max(30),
  label:z.string().max(40),
  target:z.string().max(500),
  color:z.string().regex(/^#[0-9a-f]{6}$/i),
  style:z.enum(["for-the-badge","flat","flat-square","plastic"]),
  logo:z.boolean(),
  visible:z.boolean(),
});
export type ProfileButton = z.infer<typeof buttonConfig>;
export type Service = ProfileButton["kind"];

export function createButton(kind:Service, target=""):ProfileButton {
  const [title,hex]=services[kind];
  const label={github:target,portfolio:"Visit",linkedin:"Connect",x:"Follow",email:"Say hi",youtube:"Watch",custom:"Open"}[kind];
  // Use the same field order when creating and restoring history snapshots.
  return buttonConfig.parse({kind,title,target:target.slice(0,500),label:label.slice(0,40),style:"for-the-badge",color:"#"+hex,logo:true,visible:true});
}

export function initialButtons(login:string, website="", twitter="", linkedin="", email=""){
  const buttons=[createButton("github",login)];
  if(website) buttons.push(createButton("portfolio",website));
  if(twitter) buttons.push(createButton("x",twitter));
  if(linkedin) buttons.push(createButton("linkedin",linkedin));
  if(email) buttons.push(createButton("email",email));
  return buttons;
}

const encode=(s:string)=>encodeURIComponent(s.toWellFormed()).replaceAll("(", "%28").replaceAll(")", "%29");
export function destination({kind,target}:ProfileButton) {
  const input=target.trim();
  if(!input || /[\s<>\\]/.test(input))return "";
  switch(kind){
    case "github":{
      const handle=input.replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i,"").replace(/^@/,"").replace(/\/$/,"");
      return /^[a-z0-9-]{1,39}$/i.test(handle)?"https://github.com/"+handle:"";
    }
    case "email":
      return /^[^@?]+@[^@?]+\.[^@?]+$/.test(input)?"mailto:"+encode(input).replace("%40","@"):"";
    case "linkedin":{
      const handle=input.replace(/^(?:(?:https?:\/\/)?(?:www\.)?linkedin\.com\/)?in\//i,"").split(/[/?#]/)[0];
      return /^[\w-]+$/.test(handle)?"https://www.linkedin.com/in/"+handle:"";
    }
    case "x":{
      const handle=input.replace(/^(?:https?:\/\/)?(?:www\.)?(?:twitter|x)\.com\//i,"").replace(/^@/,"").split(/[/?#]/)[0];
      return /^\w+$/.test(handle)?"https://x.com/"+handle:"";
    }
    case "youtube":{
      const handle=input.replace(/^(?:https?:\/\/)?(?:www\.)?youtube\.com\//i,"").replace(/^@/,"");
      return /^[\w.-]+$/.test(handle)?"https://www.youtube.com/@"+handle:"";
    }
    default:
      try{
        const u=new URL(/^[a-z][\w+.-]*:/i.test(input)?input:"https://"+input);
        if(!/^https?:$/.test(u.protocol)||u.username||u.password||!u.hostname.includes("."))return "";
        return u.href.replaceAll("(", "%28").replaceAll(")", "%29");
      }catch{return ""}
  }
}

export function badgeImage(button:ProfileButton) {
  const [title,,logo]=services[button.kind];
  const query=new URLSearchParams({label:button.title.trim()||title,message:button.label.trim()||"Open",color:button.color.slice(1),style:button.style});
  if(button.logo&&logo){query.set("logo",logo);query.set("logoColor","white")}
  return "https://img.shields.io/static/v1?"+query.toString();
}

export function buttonsMarkdown(buttons:ProfileButton[]) {
  return buttons.flatMap(button=>{
    const href=destination(button);
    if(!href||!button.visible)return [];
    const alt=(button.title.trim()||services[button.kind][0]).replace(/[^\p{L}\p{N} ._-]/gu,"");
    return ["[!["+(alt||"Link")+"]("+badgeImage(button)+")]("+href+")"];
  }).join(" ");
}
