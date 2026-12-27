"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Bookmark,Search,MoveRight} from "lucide-react";
import {useAccess} from "@/components/Access";
import {account} from "@/components/Account";
import {PortfolioMiniPreview} from "@/components/PortfolioMiniPreview";
import {storiesMeta,storyRecipe} from "@/lib/data-stories";
import {exhibitions} from "@/lib/exhibitions";
import {svgOrigin} from "@/lib/portable";
const catalog=[...exhibitions.slice(16),...storiesMeta.slice(16),...exhibitions.slice(0,16),...storiesMeta.slice(0,16)];
const scenes=[exhibitions[4],storiesMeta[4],exhibitions[5],exhibitions[6],storiesMeta[9],exhibitions[12]];
const href=(item:typeof catalog[number],user:string)=>item.kind==="readme"?"/templates?skin="+item.slug+"&u="+user:"/portfolio/template/"+item.slug+"?u="+user;
function retryImage(image:HTMLImageElement|null){
 // A server-rendered image can fail before React attaches its error listener.
 if(image?.complete&&!image.naturalWidth&&location.origin!==svgOrigin&&image.src.startsWith(svgOrigin+"/api/"))
   image.src=image.src.slice(svgOrigin.length);
}
function Thumbnail({item,user}:{item:typeof catalog[number];user:string}){
 if(item.kind==="portfolio")return <PortfolioMiniPreview skin={item} username={user}/>;
 return <img loading="lazy" alt="" ref={retryImage} onError={e=>retryImage(e.currentTarget)} src={svgOrigin+"/api/skin/"+item.slug+"/"+user+".svg?palette="+item.previewTheme+"&accent="+storyRecipe(item.slug)?.accent}/>;
}
export function Showcase({initial,savedOnly}:{initial:string;savedOnly:boolean}){
 const {session,ask}=useAccess();
 const [demo,setDemo]=useState(initial);
 const user=session?.login||demo||"octocat";
 const [query,search]=useState("");
 const [tab,select]=useState(savedOnly?"Saved":"Portfolio");
 const [limit,show]=useState(6);
 const [list,setList]=useState<string[]>([]);
 const [owner,setOwner]=useState("");
 const [message,report]=useState("");
 const [pending,wait]=useState("");
 const [retry,refresh]=useState(0);
 const gallery=useRef<HTMLElement>(null);
 const ready=!!session?.account&&session.account===owner;
 useEffect(()=>{
  const controller=new AbortController();
  setOwner("");setList([]);
  if(session?.account)fetch("/api/account?view=shortlist",{cache:"no-store",signal:controller.signal}).then(r=>r.json()).then(data=>{
   if(controller.signal.aborted)return;
   if(!Array.isArray(data.items)||data.account!==session.account)throw Error();
   setList(data.items.map((item:{slug:string})=>item.slug));setOwner(data.account);
  }).catch(()=>{if(!controller.signal.aborted)report("Unable to load saved designs.")});
  return ()=>controller.abort();
 },[session?.account,retry]);
 async function toggle(item:typeof catalog[number]){
  if(!session?.account){ask("login");return}
  if(!ready||pending)return;
  wait(item.slug);report("");
  const save=!list.includes(item.slug);
  try{
   await account({action:"shortlist",kind:item.kind,slug:item.slug,save});
   setList(s=>save?[item.slug,...s]:s.filter(id=>id!==item.slug));
  }catch{report("Could not update your shortlist.")}finally{wait("")}
 }
 const results=catalog.filter(t=>(tab==="Saved"?ready&&list.includes(t.slug):t.kind===tab.toLowerCase())&&
  [t.name,t.description,...t.tags].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
 function browse(kind:string){
  select(kind);show(6);search("");gallery.current?.scrollIntoView({block:"start"});
 }
 return <div className="gfShow">
 <div className="gfHall" onPointerMove={e=>{
  if(e.pointerType!=="mouse")return;
  const el=e.currentTarget;
  el.style.setProperty("--pan",(e.clientX/innerWidth-.5)*32+"px");
  el.style.setProperty("--tilt",(e.clientY/innerHeight-.5)*20+"px");
 }}>
 <div className="gfSpace" inert aria-hidden="true">{scenes.map(t=><div key={t.slug}><Thumbnail item={t} user={user}/></div>)}</div>
 <div className="gfLead">
 <span className="gfStamp"><i/> GitFaces / Showcase</span>
 <h1>Code with<br/><em>character.</em></h1>
 <p>Turn your public GitHub projects into an interactive portfolio or a README that updates itself.</p>
 {session?.login?<Link className="gfUser" href="/signin">@{user} ↗</Link>:<form onSubmit={async e=>{
 e.preventDefault();const input=String(new FormData(e.currentTarget).get("login")).trim().replace(/^@/,"");
 if(!/^[a-z0-9-]{1,39}$/i.test(input)){report("Enter a GitHub username.");return}
 wait("lookup");report("");
 try{const res=await fetch("/api/github/"+encodeURIComponent(input));const data=await res.json();if(!res.ok)throw Error(data.error||"Profile unavailable");setDemo(data.login);browse(tab==="Saved"?"Portfolio":tab)}
 catch(err){report(err instanceof Error?err.message:"Try again.")}finally{wait("")}
 }}><span>@</span><input name="login" defaultValue={demo} placeholder="GitHub username" aria-label="GitHub username" maxLength={40} required/><button disabled={!!pending}>{pending==="lookup"?"Loading…":"Preview"} <MoveRight size={17}/></button></form>}
 {message&&!pending&&<div role="alert">{message}</div>}
 <div className="gfChoices"><button onClick={()=>browse("Portfolio")}>Explore portfolios ↘</button><button onClick={()=>browse("README")}>Explore READMEs ↘</button></div>
 </div></div>
 <section className="gfGallery" ref={gallery}>
 <div className="gfShelf"><div><small>@{user} · {results.length} {results.length===1?"design":"designs"}</small><h2>Design library</h2></div>
 <div className="gfTabs">{["Portfolio","README","Saved"].map(k=><button key={k} onClick={()=>browse(k)} aria-pressed={tab===k}>{k}</button>)}</div>
 <label><Search size={17}/><input type="search" placeholder="Find a design" aria-label="Search designs" value={query} onChange={e=>{search(e.target.value);show(6)}}/></label></div>
 {message&&<p role="alert">{message} <button onClick={()=>{report("");refresh(n=>n+1)}}>Retry</button></p>}
 {tab==="Saved"&&!session?.account?<button className="gfMore" onClick={()=>ask("login")}>Sign in to see saved designs</button>:tab==="Saved"&&!ready?<p>Loading your shortlist…</p>:!results.length?<p>{query?"No matching designs.":"Bookmark a design to save it here."}</p>:null}
 <div className="gfCards">{results.slice(0,limit).map(t=><article key={t.slug}>
 <Link prefetch={false} href={href(t,user)} className={"gfThumb "+t.kind} aria-label={"Preview "+t.name}><Thumbnail item={t} user={user}/><span>Open preview <ArrowUpRight size={14}/></span></Link>
 <div className="gfTitle"><Link href={href(t,user)} prefetch={false}>{t.name}</Link><button title={ready?"Save to your shortlist":"Sign in to save"} aria-label={"Save "+t.name} aria-pressed={ready&&list.includes(t.slug)} disabled={!!pending||!!session?.account&&!ready} onClick={()=>toggle(t)}><Bookmark size={18} fill={ready&&list.includes(t.slug)?"currentColor":"none"}/></button></div>
 <p>{t.description}</p>
 </article>)}</div>
 {results.length>limit&&<button className="gfMore" onClick={()=>show(limit+6)}>Show more · {results.length-limit} left ↓</button>}
 <Link className="gfAll" href={(tab==="README"?"/templates":"/portfolio")+"?u="+user}>Browse the full {tab==="README"?"README":"portfolio"} collection ↗</Link>
 </section></div>
}
