import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { chromium } from "playwright";

const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    baseURL: process.env.GITFACES_URL || "http://127.0.0.1:3150",
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name }).first();
  async function download(name) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button(name).click(),
    ]);
    return JSZip.loadAsync(await readFile(await file.path()));
  }
  await page.goto("/");
  await button("Stack layers").click();
  await button("Expand").click();
  await button("Rotate model").click();
  await button("Reset model").click();
  await button("Portfolio").click();
  assert.equal(await page.locator(".tile iframe").count(), 3);
  await page.keyboard.press("Control+k");
  const field = page.getByRole("dialog").getByRole("textbox");
  await field.fill("Commit Grid");
  await field.press("Enter");
  await page.waitForURL("**/templates?skin=commit-grid");
  await page
    .locator("#preview")
    .getByText("Commit Grid", { exact: true })
    .first()
    .waitFor();
  await page.locator(".choices img").first().waitFor();
  const broken = await page
    .locator(".choices img")
    .evaluateAll(async (images) => {
      await Promise.all(
        images.map((img) => {
          img.loading = "eager";
          return img.decode().catch(() => {});
        }),
      );
      return images.filter((img) => !img.naturalWidth).map((img) => img.src);
    });
  assert.deepEqual(broken, []);
  await button("Publish on GitHub").click();
  const zip = await download("Download ZIP");
  assert.match(
    await zip.file("README.md").async("string"),
    /gitfaces\/card-1.svg/,
  );
  assert.match(
    await zip.file("gitfaces/card-1.svg").async("string"),
    /Commit Grid/,
  );
  await page.keyboard.press("Escape");
  await page.goto("/builder");
  await button("Publish on GitHub").click();
  const custom = await download("Download ZIP");
  assert.ok(
    Object.keys(custom.files).filter((path) => path.endsWith(".svg")).length >
      1,
  );
  await page.goto("/portfolio/builder");
  await button(/Continue to customize/i).click();
  await page
    .getByPlaceholder(/Custom headline/)
    .fill("A custom portfolio headline");
  await button(/Review draft/i).click();
  await button(/Publish options/i).click();
  const site = await download(/Download ZIP/);
  assert.match(
    await site.file("index.html").async("string"),
    /A custom portfolio headline/,
  );
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await button("Toggle menu").click();
  await page
    .getByRole("navigation")
    .getByText("Templates", { exact: true })
    .click();
  await page.waitForURL("**/templates");
  await page.locator(".jump a").last().click();
  await page.waitForURL("**/templates#preview");
  for (const url of [
    "/portfolio/builder",
    "/portfolio",
    "/pricing",
    "/signin",
    "/tools/github-wrapped",
    "/tools/avatars",
    "/tools/readme-agent",
    "/blog",
    "/learn/portfolio-tutorial",
    "/learn/readme-tutorial",
    "/p/octocat?sample=1",
    "/portfolio/template/the-room",
  ]) {
    const res = await page.goto(url);
    assert.ok(res.ok(), url);
    if (url === "/portfolio/builder")
      assert.ok(
        await page
          .locator(".steps")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      url,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Desktop and phone checks passed, including 3D controls, search, previews and ZIP exports.",
  );
} finally {
  await browser.close();
}
