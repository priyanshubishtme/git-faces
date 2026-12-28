import test from "node:test"
import assert from "node:assert/strict"
import {formatSection} from "../src/lib/section-style.ts"
import {studio} from "../src/lib/draft.ts"
import {projectSection,focusSection,refreshProjects} from "../src/lib/projects.ts"
import {buildSampleProfile} from "./profile-fixture.ts"

test("daily refresh retains a single edited heading and its alignment",()=>{
  const profile=buildSampleProfile("octocat")
  for(const [id,source] of [["repos",projectSection(profile)],["focus",focusSection(profile)]]){
    const md=formatSection(source,{title:"My & yours",align:"center"},id)
    assert.ok(md.includes("<h3>My &amp; yours</h3>")&&!md.includes("### "))
    assert.equal(refreshProjects(md,profile),md)
  }
})

test("section formatting preserves old drafts and protects user content",()=>{
  const old='<p align="center">\n<img width="820" src="public.svg"/>\n</p>'
  assert.equal(formatSection(old,undefined,"stats"),old)
  const updated=formatSection(old,{align:"right",width:65,title:"A & B",caption:"<sample>"},"stats")
  assert.ok(updated.includes('<p align="right">'))
  assert.ok(updated.includes('width="65%"'))
  assert.ok(updated.includes("A &amp; B") && updated.includes("&lt;sample&gt;"))
  assert.ok(formatSection(old,{align:"left",width:50},"imported").includes(old))
  assert.equal(formatSection("",{title:"Title"},"skills"),"")
})
test("draft validation accepts alignment edits and rejects invalid widths and markup in alignment",()=>{
  const schema=studio.shape.sectionStyles
  assert.ok(schema.safeParse(undefined).success)
  assert.ok(schema.safeParse({hero:{align:"right",width:75}}).success)
  assert.ok(!schema.safeParse({hero:{align:'">',width:75}}).success)
  assert.ok(!schema.safeParse({hero:{width:105}}).success)
})
