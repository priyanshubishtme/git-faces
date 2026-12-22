import test from "node:test";
import assert from "node:assert/strict";
import {webProfiles,GithubApiError} from "../src/lib/web-profile.ts";
import {buildSampleProfile} from "./profile-fixture.ts";

const limit=new GithubApiError("Limited",429,"RATE_LIMIT");
test("a throttled preview shares one matching public profile across cards",async()=>{
  let calls=0;
  const get=webProfiles(async()=>{throw limit},async()=>{
    calls++;
    return Response.json(buildSampleProfile("octocat"));
  });
  const profiles=await Promise.all([get("@Octocat"),get("octocat")]);
  assert.equal(profiles[0].source,"cache");
  assert.equal((await get("Octocat")).login,"octocat");
  assert.equal(calls,1);
});
test("a failed or mismatched fallback never substitutes another account",async()=>{
  for(const data of [Response.json(buildSampleProfile("other")),new Response(null,{status:503})]){
    const get=webProfiles(async()=>{throw limit},async()=>data);
    await assert.rejects(get("octocat"),limit);
  }
});
test("a missing GitHub username does not fall back to a stale snapshot",async()=>{
  const missing=new GithubApiError("Missing",404,"NOT_FOUND");
  const get=webProfiles(async()=>{throw missing},async()=>{assert.fail("unexpected request")});
  await assert.rejects(get("missing"),missing);
});
