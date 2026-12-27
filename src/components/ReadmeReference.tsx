"use client";
import {useState} from "react";
import {svgOrigin} from "@/lib/portable";
import {useProfileName} from "./useProfileName";

export function ReadmeReference(){
 const login=useProfileName()||"octocat";
 const [card,pick]=useState("rover"),[copied,set]=useState(false);
 const link=svgOrigin+"/api/widget/"+card+"/"+login+".svg?palette=dark&accent=cyan";
 const code=`[![${login} · ${card}](${link})](https://github.com/${login})`;
 return <article className="readmeReference">
 <div><span className="eyebrow">Developer reference</span>
 <h2>Paste once, keep the graphics live</h2>
 <p>In Studio choose <b>Copy live</b>. Open your public <code>{login}/{login}</code> repository and edit <code>README.md</code> at the root of the default branch. Keep a copy of any text you want to preserve. Paste the Markdown on a new line, use GitHub Preview, then commit.</p>
 <p>GitHub fetches the image from a public HTTPS address. GitFaces checks cached profile data on demand after an hour. GitHub’s own image cache can delay changes. No GIF, token or workflow is needed for live images.</p></div>
 <div className="exampleEmbed">
 <label>Try a component <select aria-label="Example component" value={card} onChange={e=>{pick(e.target.value);set(false)}}>{["rover","skyline","moth","delta","dispatch","snake","compare","calendar"].map(k=><option key={k}>{k}</option>)}</select></label>
 <img loading="lazy" src={link} alt={card+" for "+login}/>
 <pre>{code}</pre>
 <button className="btn-primary" onClick={async()=>{try{await navigator.clipboard.writeText(code);set(true)}catch{window.prompt("Copy this Markdown",code)}}}>{copied?"Copied":"Copy example"}</button>
 </div>
 <div className="fieldNotes">
 <h3>Choose what updates</h3>
 <p><b>Hosted images</b> · Profile signal follows your bio. Project dispatch follows the latest pushes. Charts update at their existing addresses. Typed paragraphs, tables and link destinations stay as copied.</p>
 <p><b>Download GIF</b> · A snapshot for sharing. Upload it to your repository and reference it with <code>![Activity](./rover.gif)</code>. Replace the file to change its data.</p>
 <p><b>One component</b> · In <a href={"/tools/stats?card="+card+"&u="+login}>Stats &amp; components</a>, choose <b>Download for GitHub</b> and keep daily updates on. Extract the ZIP at the repository root. Commit <code>gitfaces-components/{card}/</code> and <code>.github/workflows/gitfaces-{card}.yml</code>. Paste <b>Copy embed for ZIP</b> into your existing README. This workflow updates only the card.</p>
 <p><b>Profile buttons</b> · In <a href={"/builder?u="+login}>Studio</a> choose <b>Links</b>. Add your profile, portfolio or another destination. Preview each badge and drag it into order. The titles and labels are public. Save your draft to reuse them.</p>
 <p><b>Full README updates</b> · Extract the ZIP at the repository root. Include <code>.github/workflows/gitfaces.yml</code> and <code>gitfaces/</code>. Review the workflow, enable Actions with contents write access and run <b>Refresh GitFaces</b> manually once. It schedules a daily refresh at 04:17 UTC. Keep project markers intact for automatic project text updates.</p>
 <h3>Check the data</h3>
 <p>Contributions include several kinds of GitHub activity. Commit contributions come from GitHub GraphQL when available. Public commits over 30 days use completed GitHub commit search results on indexed default branches. If neither is available the banner shows active days. Language share counts repositories by primary language.</p>
 <h3>Debug a broken image</h3>
 <p>Open the image URL in a private window. Check for an HTTP 200 response and <code>image/svg+xml</code>. Keep the palette and accent query parameters. If the direct image is current but GitHub shows an earlier version, wait for its cache. Never put API keys in a README or image URL.</p>
 <pre>curl -I "{link}"</pre>
 <a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls">GitHub image caching guide ↗</a>
 </div>
 </article>
}
