// Read-only release check. Only public account data and hosted images are requested.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {README_SKINS,PORTFOLIO_SKINS} from "../src/lib/skin-catalog.ts";
import {cards} from "../src/lib/chart-cards.ts";
import {recipe} from "../src/lib/collections.ts";
import {svgOrigin} from "../src/lib/portable.ts";
import {buildStaticPortfolioHtml} from "../src/lib/portfolio-generator.ts";

const base = new URL(process.env.GITFACES_URL || "http://127.0.0.1:3150");
const user = process.argv[2] || "priyanshubishtme";
assert.match(user,/^[a-z0-9-]{1,39}$/i);
assert.ok(base.protocol==="https:"||["localhost","127.0.0.1"].includes(base.hostname));
const data=await fetch(new URL("/api/github/"+user,base),{signal:AbortSignal.timeout(25000)});
assert.equal(data.status,200,"Start the GitFaces server and check the public username.");
const profile=await data.json();
assert.equal(profile.login.toLowerCase(),user.toLowerCase());
const paths=new Set();
for(const {slug,previewTheme} of README_SKINS){
  const {type,accent}=recipe(slug);
  paths.add("skin/"+slug+"/"+user+".svg?palette="+previewTheme+"&accent="+accent);
  paths.add("skin/insight-"+type+"/"+user+".svg");
}
for(const name of Object.keys(cards)) paths.add("widget/"+name+"/"+user+".svg");
const browser=await chromium.launch();
const errors=[];
try{
  const queue=[...paths];
  await Promise.all(Array.from({length:3},async()=>{
    const page=await browser.newPage();
    while(queue.length){
      const path=queue.shift();
      try{
        const r=await fetch(svgOrigin+"/api/"+path,{signal:AbortSignal.timeout(20000)});
        assert.equal(r.status,200);
        assert.match(r.headers.get("content-type")||"",/^image\/svg\+xml/);
        await page.evaluate(async svg=>{
          const img=new Image();
          img.src="data:image/svg+xml,"+encodeURIComponent(svg);
          await img.decode();
          if(!img.naturalWidth||!img.naturalHeight)throw Error("Empty image");
        },await r.text());
      }catch(e){errors.push(path+" "+e.message)}
    }
    await page.close();
  }));
  console.log("Checked",paths.size,"live SVGs for",profile.login);
  const page=await browser.newPage({reducedMotion:"reduce",javaScriptEnabled:false});
  await page.route("**/*",route=>route.abort());
  for(const width of [320,768,1440]){
    await page.setViewportSize({width,height:900});
    for(const {slug} of PORTFOLIO_SKINS){
      const html=buildStaticPortfolioHtml({slug,profile});
      await page.setContent(html);
      const stats=await page.evaluate(()=>({
        overflow:document.documentElement.scrollWidth-window.innerWidth,
        heading:document.querySelector("h1")?.textContent,
        projects:document.querySelectorAll(".repo-card").length
      }));
      if(stats.overflow>1||!stats.heading||stats.projects!==Math.min(12,profile.repos.length))
        errors.push(slug+" at "+width+"px "+JSON.stringify(stats));
    }
    console.log("Checked",PORTFOLIO_SKINS.length,"portfolio exports at",width+"px");
  }
}finally{await browser.close()}
assert.deepEqual(errors,[]);
