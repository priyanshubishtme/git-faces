import { test } from "node:test";
import assert from "node:assert/strict";
import { generateDesign } from "../src/lib/designer-server.ts";
import { presets } from "../src/lib/design.ts";
const origin = "https://studio.test";
const fake = "sk-unit-test-placeholder";
function request(from = origin, body: unknown = { prompt: "Make it green" }) {
  return new Request(origin + "/api/design", {
    method: "POST",
    headers: {
      origin: from,
      authorization: "Bearer " + fake,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
function response(layout: unknown) {
  return Response.json({
    output: [
      {
        type: "message",
        content: [{ type: "output_text", text: JSON.stringify(layout) }],
      },
    ],
  });
}
test("Designer sends a single scoped request and does not echo credentials", async () => {
  const res = await generateDesign(request(), async (url, init) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    assert.equal(init?.redirect, "error");
    assert.ok(!String(init?.body).includes(fake));
    assert.equal(JSON.parse(String(init?.body)).store, false);
    return response(presets[1]);
  });
  assert.match(res.headers.get("cache-control")!, /no-store/);
  assert.deepEqual(await res.json(), presets[1]);
});
test("Cross-origin and out-of-schema requests never reach the provider", async () => {
  let calls = 0;
  for (const req of [
    request("https://wrong.test"),
    request(origin, { prompt: "hello", markdown: "secret" }),
    request(origin, { prompt: fake }),
  ]) {
    const res = await generateDesign(req, async () => {
      calls++;
      return response(presets[1]);
    });
    assert.equal(res.ok, false);
  }
  assert.equal(calls, 0);
});
test("Reject arbitrary output, markup, duplicate blocks and provider errors", async () => {
  for (const data of [
    { hero: "<script>" },
    { ...presets[0], phrase: "<img>" },
    { ...presets[0], blocks: ["hero", "hero"] },
    null,
  ]) {
    const res = await generateDesign(request(), async () =>
      data ? response(data) : new Response(fake, { status: 401 }),
    );
    assert.ok(!res.ok);
    assert.equal((await res.text()).includes(fake), false);
  }
});
