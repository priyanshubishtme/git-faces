"use client"
import {useState} from "react"
import Link from "next/link"
import {ArrowRight,ArrowLeft} from "lucide-react"
const readme=[
 ["design","Choose your banner","Open Templates and enter a public GitHub username. Search for a design or filter by style. Choose a banner to see your own profile and repositories. Select Edit in studio to keep working in a new tab.","/templates","Open templates"],
 ["edit","Customize the README","In Custom Studio, open Skills. Checked chips appear in your README. Use Text & links for your introduction, then drag the section cards in Page order. Switch to Code to inspect the Markdown.","/builder","Open Custom Studio"],
 ["export","Keep the stats current","Choose Export README with daily updates on. Extract the ZIP and review README.md, gitfaces and .github/workflows/gitfaces.yml. Add all three to the default branch of your public username/username repository. Allow Actions to write contents. Run Refresh GitFaces once to check the setup.","/tools/stats","Explore components"]
]
const portfolio=[
 ["site","See the full website","Choose a portfolio design and select Full website. Scroll through its projects and language sections. Close the preview, enter your GitHub username and select Use template.","/portfolio","Browse portfolios"],
 ["settings","Choose projects and style","Set your goal, then choose Continue to customize. Expand Appearance & projects to change your headline font, accent and motion. Pick up to six repositories in order. Use the desktop, tablet and phone buttons to check your changes.","/portfolio/builder?template=opal-torus","Customize Opal Torus"],
 ["download","Keep your edits","Choose Review draft, then Publish options and Download ZIP. Extract it and open index.html. This static file includes your custom text. The live profile link uses the default copy for your goal and tone. The ZIP also includes public data in profile.json.","/portfolio/builder","Open portfolio builder"]
]
export function Guide({site=false}:{site?:boolean}){
 const [step,set]=useState(0)
 const steps=site?portfolio:readme
 const [image,title,body,href,action]=steps[step]
 return <div className="wrap guide">
 <div className="eyebrow">GitFaces guides / {site?"Portfolio":"README"}</div>
 <h1>{site?"Build your portfolio":"Build your GitHub README"}</h1>
 <nav aria-label="Guide steps">{steps.map(([,name],i)=><button key={name} aria-pressed={i===step} onClick={()=>set(i)}>0{i+1} · {name}</button>)}</nav>
 <section>
 <a className="guidePicture" target="_blank" rel="noopener" href={"/guides/"+image+".webp"}><img src={"/guides/"+image+".webp"} alt={title+" in GitFaces"}/><small>Enlarge screenshot ↗</small></a>
 <div aria-live="polite"><small>Step {step+1} of 3</small><h2>{title}</h2><p>{body}</p><Link href={href} target={href==="/builder"?"_blank":undefined}>{action} ↗</Link>
 <div className="guideButtons"><button className="btn-secondary" disabled={step===0} onClick={()=>set(step-1)}><ArrowLeft size={15}/>Back</button>
 <button className="btn-primary" onClick={()=>set((step+1)%3)}>{step===2?"Restart":"Next"}<ArrowRight size={15}/></button></div></div>
 </section>
 <details><summary>{site?"What can I publish?":"How do image links, updates and API keys work?"}</summary>
 <p>{site?"The HTML and inline artwork can be hosted on a static site. Keep profile.json private if you want to limit the public details. Export again to change a static site.":"Copy image Markdown gives you the link syntax for a single banner. When working locally, save the SVG as gitfaces/card-1.svg beside the README folder structure. The full ZIP includes those assets. On an HTTPS deployment, copied links point to the hosted API. A key is only needed for optional AI design and never goes into your export."}</p></details>
 </div>
}
