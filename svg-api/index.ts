import {publicCache} from "../src/lib/public-cache"
import {neon} from "@neondatabase/serverless"
import {getGithubProfile} from "../src/lib/github"
import {getReadmeSkin} from "../src/lib/skin-catalog"
import {renderReadmeSkinSvg} from "../src/lib/svg-skins"
import {renderWidgetSvg,type WidgetType} from "../src/lib/svg-widgets"
import {cards} from "../src/lib/chart-cards"
import {statsThemes} from "../src/lib/stats-themes"
import {stillSvg} from "../src/lib/still"
import type {ProfileData,PaletteId,AccentId} from "../src/lib/types"

// One refresh per handle across all banners, widgets and cold starts.
const profileFor = publicCache(readProfile, 48, 120_000)
async function readProfile(login:string):Promise<ProfileData>{
 const sql=neon(process.env.DATABASE_URL!)
 const read=async()=> (await sql`SELECT profile, updated > now()-interval '1 hour' fresh FROM svg_cache WHERE login=${login}`)[0]
 const cached=await read()
 if(cached?.fresh) return cached.profile
 const lease=await sql`INSERT INTO svg_cache(login,lease) VALUES(${login},now()+interval '40 seconds')
 ON CONFLICT(login) DO UPDATE SET lease=excluded.lease
 WHERE (svg_cache.lease IS NULL OR svg_cache.lease<now()) AND (svg_cache.updated IS NULL OR svg_cache.updated<now()-interval '1 hour') RETURNING login`
 if(lease.length){
  try {
   await sql`DELETE FROM limits WHERE bucket='svg-hour' AND expires<${Date.now()}`
   await sql`DELETE FROM svg_cache WHERE coalesce(updated,lease)<now()-interval '7 days'`
   const [quota]=await sql`INSERT INTO limits VALUES('svg-hour',1,${Date.now()+3600000})
    ON CONFLICT(bucket) DO UPDATE SET tries=limits.tries+1 RETURNING tries`
   if(quota.tries>22)throw Error("Busy")
   const data=await getGithubProfile(login)
   delete data.currentReadme
   await sql`UPDATE svg_cache SET profile=${JSON.stringify(data)}::jsonb,updated=now(),lease=NULL WHERE login=${login}`
   return data
  } catch {
   if(cached?.profile)return cached.profile
   throw Error("Unavailable")
  }
 }
 if(cached?.profile)return cached.profile
 for(let i=0;i<7;i++){
  await new Promise(r=>setTimeout(r,500))
  const row=await read()
  if(row?.profile)return row.profile
 }
 throw Error("Unavailable")
}

export default {
 async fetch(req:Request){
  const url=new URL(req.url), q=url.searchParams
  const handle=url.pathname.match(/^\/api\/github\/([a-z\d-]{1,39})$/i)?.[1]
  if(handle&&req.method==="GET"){
   try{
    const profile=await profileFor(handle.toLowerCase())
    // Only public GitHub fields. Never return account, draft or session data.
    return Response.json({...profile,currentReadme:undefined,source:"cache"},{
      headers:{"Cache-Control":"public, max-age=300, stale-while-revalidate=1800","X-Content-Type-Options":"nosniff"}
    })
   }catch{return new Response("Profile unavailable",{status:503,headers:{"Cache-Control":"no-store"}})}
  }
  const match=url.pathname.match(/^\/api\/(skin|widget)\/([\w-]+)\/([\w-]{1,39})\.svg$/)
  if(!match||url.search.length>1200||!["HEAD","GET"].includes(req.method))return new Response("Not found",{status:404})
  const [,kind,id,user]=match
  const palette=(q.get("palette")||"dark") as PaletteId,accent=(q.get("accent")||"copper") as AccentId
  const theme=q.get("theme")||undefined,repo=q.get("repo")||undefined,text=q.get("text")?.slice(0,100)||undefined
  const valid=kind==="widget"?Object.hasOwn(cards,id):getReadmeSkin(id)||/^insight-(city|signal|spectrum|index)$/.test(id)
  if(!valid||!/^[-a-z0-9]+$/i.test(user)||!["dark","jewel","terminal","light","warm"].includes(palette)||!["cyan","green","red","slate","purple","copper"].includes(accent)||(theme&&!Object.hasOwn(statsThemes,theme)))return new Response("Invalid card",{status:400})
  try{
   const p=await profileFor(user.toLowerCase())
   if(id==="pin"&&repo&&!p.repos.some(r=>r.name===repo))return new Response("Unknown repository",{status:404})
   const svg=kind==="skin"?renderReadmeSkinSvg(id,p,palette,accent):renderWidgetSvg(id as WidgetType,p,{theme,palette,accent,repo,text})
   return new Response(req.method==="HEAD"?null:q.get("still")==="1"?stillSvg(svg):svg,{headers:{
    "Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=1800, stale-while-revalidate=3600",
    "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; sandbox","X-Content-Type-Options":"nosniff"
   }})
  }catch{return new Response("Profile unavailable",{status:503,headers:{"Retry-After":"60","Cache-Control":"no-store"}})}
 }
}
