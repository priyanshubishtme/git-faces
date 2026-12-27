import { test } from "node:test";
import assert from "node:assert/strict";
import { publicCache } from "../src/lib/public-cache.ts";

test("A gallery of 23 concurrent cards needs one read per profile", async () => {
  let reads=0, time=0;
  const get = publicCache(async login => ({login, n:++reads}), 2, 100, ()=>time);
  const cards = await Promise.all(Array.from({length:23},()=>get("a")));
  assert.ok(cards.every(card=>card.login==="a"&&card.n===1));
  assert.equal((await get("b")).n,2);
  assert.equal((await get("a")).n,1);
  await get("c");
  assert.equal((await get("b")).n,4);
  time=100;
  assert.equal((await get("b")).n,5);
});

test("A failed request never poisons retries",async()=>{
  let attempt=0;
  const get=publicCache(async()=>{if(!attempt++)throw Error("offline");return "ok"},3,5000);
  await assert.rejects(get("test"),/offline/);
  assert.equal(await get("test"),"ok");
});
