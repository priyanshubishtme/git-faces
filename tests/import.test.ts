import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../src/app/api/import/route.ts";

function request(branch:string){
  const nextUrl=new URL("https://example.org/api/import?repo=octocat/test");
  nextUrl.searchParams.set("ref",branch);
  return GET({nextUrl} as Parameters<typeof GET>[0]);
}
test("public import keeps the branch and enforces the same size limit during GitHub throttling",async t=>{
  const calls:string[]=[];
  t.mock.method(globalThis,"fetch",async(url:string)=>{
    calls.push(url);
    if(url.startsWith("https://api.github.com/"))return new Response("",{status:429});
    return new Response(url.includes("/HEAD/")?"x".repeat(100001):"# Profile");
  });
  const result=await request("feature/hello");
  assert.deepEqual(await result.json(),{text:"# Profile"});
  assert.equal(calls[1],"https://raw.githubusercontent.com/octocat/test/feature/hello/README.md");
  assert.equal((await request("")).status,413);
  assert.equal((await request("../other")).status,400);
  assert.equal(calls.length,5);
});
