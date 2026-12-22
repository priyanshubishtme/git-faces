import assert from "node:assert/strict";
import test from "node:test";
import {
  focusSection,layouts,
  projectSection,
  refreshProjects,
} from "../src/lib/projects.ts";
import { buildSampleProfile } from "./profile-fixture.ts";
import { buildReadmeMarkdown } from "../src/lib/readme-markdown.ts";
const profile = buildSampleProfile("octocat");
for (const layout of layouts)
  test(
    layout +
      " refreshes new top projects, keeps chosen order and escapes descriptions",
    () => {
      const one = profile.repos[0],
        two = profile.repos[1];
      const updated = {
        ...profile,
        repos: [
          { ...one, name: "new-project", description: "<script> | data" },
          two,
          one,
        ],
      };
      const section = projectSection(profile, layout);
      const output = refreshProjects("Intro\n" + section + "\nOutro", updated);
      assert.match(output, /new-project/);
      assert.doesNotMatch(output, /<script>/);
      assert.ok(output.startsWith("Intro") && output.endsWith("Outro"));
      const manual = refreshProjects(
        projectSection(profile, layout, [two.name, one.name]),
        updated,
      );
      assert.ok(manual.indexOf(two.name) < manual.indexOf(one.name));
      assert.doesNotMatch(manual, /new-project/);
    },
  );
test("An image-only README omits all optional sections", () => {
  const text = buildReadmeMarkdown({
    profile,
    slug: "pixel-studio",
    palette: "dark",
    accent: "cyan",
    about: false,
    stats: false,
    showProjects: false,
  });
  assert.doesNotMatch(text, /###/);
});
test("Currently building follows the top repository while keeping nearby text",()=>{
  const latest={...profile,repos:[{...profile.repos[0],name:"next-project"}]}
  assert.equal(refreshProjects("Intro\n"+focusSection(profile)+"\nOutro",latest),"Intro\n"+focusSection(latest)+"\nOutro")
})
test("Repository descriptions keep readable apostrophes while still escaping HTML", () => {
  const sample = {
    ...profile,
    repos: [
      {
        ...profile.repos[0],
        description: "Developer's tool with <b>bold</b>",
      },
    ],
  };
  const table = projectSection(sample, "table");
  assert.match(table, /Developer's tool/);
  assert.doesNotMatch(table, /&apos;/);
  assert.doesNotMatch(table, /<b>/);
});
