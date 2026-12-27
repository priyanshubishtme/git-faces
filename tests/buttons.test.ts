import {test} from "node:test";
import assert from "node:assert/strict";
import {buttonsMarkdown,createButton,initialButtons,destination,buttonConfig} from "../src/lib/profile-buttons.ts";
import {componentFiles} from "../src/lib/readme-bundle.ts";
import {readFileSync} from "node:fs";

test("Existing links migrate in order with safe, editable badge defaults",()=>{
  const row=initialButtons("octocat","example.org/a(b)","@example","in/octocat","user@example.org");
  assert.equal(JSON.stringify(row),JSON.stringify(row.map(item=>buttonConfig.parse(item))));
  const md=buttonsMarkdown(row);
  for (const s of ["github.com/octocat","https://example.org/a%28b%29","https://x.com/example","linkedin.com/in/octocat","mailto:user@example.org"])assert.ok(md.includes(s));
  row[0].title="Code";
  row[0].label="View & star";
  row[0].color="#225588";
  row[1].visible=false;
  const custom=buttonsMarkdown(row.reverse());
  assert.ok(custom.includes("label=Code&message=View+%26+star&color=225588"));
  assert.ok(custom.indexOf("mailto:")<custom.indexOf("github.com/"));
  assert.ok(!custom.includes("Portfolio"));
});

test("Button links cannot break out of Markdown or include URL credentials",()=>{
  for(const address of ["javascript:alert(1)","data:text/html,bad","https://me:password@example.org","https://example.org/ )","file:///test"]){
    assert.equal(destination(createButton("custom",address)),"");
  }
  const evil={...createButton("portfolio","example.org"),title:"x](bad)[!",label:"evil ) [x]"};
  assert.ok(!buttonsMarkdown([evil]).includes("](bad)"));
  assert.ok(!buttonConfig.safeParse({...evil,color:"#ffffff&logo=broken"}).success);
});

test("Component package isolates the user's root README from scheduled updates",()=>{
  const files={
    "README.md":"![test](gitfaces/card-1.svg)",
    "gitfaces/card-1.svg":"<svg/>",
    "gitfaces/refresh.mjs":"script",
    ".github/workflows/gitfaces.yml":readFileSync("refresh/component.yml","utf8")
  };
  const zip=componentFiles("rover",files,true);
  const workflow=zip[".github/workflows/gitfaces-rover.yml"];
  assert.ok(workflow.includes("working-directory: gitfaces-components/rover"));
  assert.doesNotMatch(workflow,/__CARD__|README.md/);
  assert.ok(!zip["README.md"]);
  assert.ok(zip["gitfaces-components/rover/INSTALL.md"].includes("./gitfaces-components/rover/gitfaces/card-1.svg"));
  assert.throws(()=>componentFiles("../oops",files,true));
  assert.throws(()=>componentFiles("rover",{...files,"gitfaces/card-2.svg":"extra"},true));
  assert.ok(!Object.keys(componentFiles("rover",files,false)).some(k=>k.endsWith(".yml")));
});
