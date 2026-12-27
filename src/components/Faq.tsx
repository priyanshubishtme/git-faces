"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText, Globe, Plus, UserRound } from "lucide-react";

type Topic = "home" | "readme" | "portfolio";
const topics = {
  home: { label: "Account & pricing", icon: UserRound },
  readme: { label: "README", icon: FileText },
  portfolio: { label: "Portfolio", icon: Globe },
};
const questions: Record<Topic, [string, string][]> = {
  home: [
    ["Is GitFaces free for life?",
      "Yes. Templates, Studio, drafts and exports are free. If you use Design with AI, OpenAI bills your API key for requests."],
    ["Can I try a template without signing in?",
      "Yes. Browse the gallery and enter a public GitHub username to preview the result. Sign in to edit a design, save a draft or download a GitHub project."],
    ["Where do my drafts and preferences go?",
      "Save draft stores your edits and imported text on your GitFaces account. Open My profile to resume. Theme preferences, local layouts and gallery favorites stay in your browser. Feedback goes to the server."],
    ["Does GitFaces change my GitHub profile?",
      "Previewing, saving and downloading leave GitHub untouched. You decide what to commit. The optional pull request tool requires a token and leaves the final merge to you."],
    ["Where can I suggest a feature or report a bug?",
      "Choose Report an issue in the footer. Include the page, device and steps to reproduce the problem. Remove credentials, cookies and private draft text before sharing."],
  ],
  readme: [
    ["How do I import my existing README?",
      "In Studio, open Import. Enter a public GitHub username or owner/repository, paste Markdown or select a file. Review the content and choose Add to README."],
    ["How do I make my stats update automatically?",
      "Choose Copy live in Studio. Paste the Markdown into README.md in the public repository named after your GitHub username. Commit once. The graphics refresh on demand and may take longer to change in GitHub’s cache. The surrounding text stays as pasted."],
    ["Can I add one card without replacing my README?",
      "Yes. In Stats & components, select Add to README to copy a hosted embed. To use Actions instead, download the component ZIP with daily updates, commit its two folders and paste Copy embed for ZIP into your README. Only that card gets updated."],
    ["How do I customize my profile buttons?",
      "Open Links in Studio. Choose a button to change its label, destination, shape, color or icon. Drag to reorder, or use the arrows. The eye hides a button without deleting it."],
    ["Where do I put the full README ZIP?",
      "Review README.md before replacing your existing file. Commit it and the gitfaces folder at the repository root. For daily updates also commit .github/workflows/gitfaces.yml, allow Actions to write contents and run Refresh GitFaces once."],
    ["What does the contribution snake show?",
      "It moves across your GitHub contribution calendar. The hosted version picks up new activity. A downloaded GIF keeps the data from the day you saved it."],
  ],
  portfolio: [
    ["How can I change the design without starting over?",
      "Open Customize in the portfolio builder and choose Change design. Check the new preview, then save your draft before leaving."],
    ["Can I choose which projects appear?",
      "In Customize, open Appearance & projects. Pick the repositories, edit their descriptions and choose Cards, List or Spotlight. Download the ZIP to keep those edits."],
    ["How do I check tablet and phone layouts?",
      "Use the device icons above the preview. On a narrow screen, choose Preview first. Return to Edit portfolio to keep working."],
    ["Does the live link include every edit?",
      "The live link uses your public GitHub data, template, goal and tone. The ZIP preserves your headline, bio, project selection and other custom changes."],
    ["Where can I host my portfolio?",
      "Upload the exported index.html to a static web host. The optional profile.json contains public profile data. Leave it out if you only need the site."],
  ],
};

export function Faq({kind="home"}:{kind?:Topic}) {
  const [topic,select] = useState<Topic>(kind);
  const guide = topic === "portfolio" ? "portfolio" : "readme";
  return <section className="wrap questions" id="faq" aria-labelledby="faq-title">
    <div className="helpIntro">
      <span className="eyebrow"><span/> FAQ</span>
      <h2 id="faq-title">{kind === "home" ? "Common questions" : kind === "readme" ? "README questions" : "Portfolio questions"}</h2>
      <div className="helpLinks">
        {topic==="home" ? <>
          <Link href="/learn/readme-tutorial"><BookOpen size={16}/>README guide<ArrowUpRight size={15}/></Link>
          <Link href="/learn/portfolio-tutorial"><Globe size={16}/>Portfolio guide<ArrowUpRight size={15}/></Link>
        </> : <Link href={"/learn/"+guide+"-tutorial"}><BookOpen size={16}/>Open the {topics[topic].label} guide<ArrowUpRight size={15}/></Link>}
      </div>
    </div>
    <div className="helpList">
      {kind==="home" && <div className="helpCategories" role="group" aria-label="FAQ topic">
        {(Object.keys(topics) as Topic[]).map(key=>{
          const Icon=topics[key].icon;
          return <button key={key} aria-pressed={topic===key} onClick={()=>select(key)}><Icon size={16}/>{topics[key].label}</button>
        })}
      </div>}
      {questions[topic].map(([q,a])=><details key={q} name="faq-answers">
        <summary>{q}<Plus size={17} aria-hidden/></summary>
        <p>{a}</p>
      </details>)}
    </div>
  </section>
}
