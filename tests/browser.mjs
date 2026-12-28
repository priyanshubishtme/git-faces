import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { chromium } from "playwright";

import {randomUUID} from "node:crypto"
import {DatabaseSync} from "node:sqlite"
import {join} from "node:path"
const testAccount="qa_"+randomUUID().slice(0,18)
const password=randomUUID()
const baseURL=process.env.GITFACES_URL||"http://127.0.0.1:3150"
assert.ok(["localhost","127.0.0.1"].includes(new URL(baseURL).hostname),"Run account tests against a local server")
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    baseURL: process.env.GITFACES_URL || "http://127.0.0.1:3150",
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(12000)
  const errors = [];
  const blocked = await page.request.post("/api/account",{headers:{Origin:"https://example.org"},data:{action:"logout"}})
  assert.equal(blocked.status(),403)
  page.on("pageerror", (e) => errors.push(page.url()+" "+e.message));
  const button = (name) => page.getByRole("button", { name }).first();
  async function download(name) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button(name).click(),
    ]);
    return JSZip.loadAsync(await readFile(await file.path()));
  }
  await page.goto("/");
  const status = await page.evaluate(
    async () =>
      (
        await fetch("/api/design", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        })
      ).status,
  );
  assert.equal(
    status,
    401,
    "Same-origin requests must reach the missing-key check",
  );
  await page.locator("#faq").getByRole("button",{name:"README",exact:true}).click();
  await page.locator("#faq").getByText("How do I customize my profile buttons?").click();
  await page.locator("#faq details[open] p").waitFor();
  assert.equal(await page.locator(".communityNav a").count(),3);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator(".machine canvas").waitFor()
  assert.equal(await page.locator(".machine button").count(),0)
  await button("Portfolio").click();
  await page.locator(".tile iframe").nth(2).waitFor({state:"attached"});assert.equal(await page.locator(".tile iframe").count(), 3);
  await page.keyboard.press("Control+k");
  const field = page.getByRole("dialog").getByRole("textbox");
  await field.fill("Commit Grid");
  await field.press("Enter");
  await page.waitForURL("**/templates?skin=commit-grid");await page.locator(".repoBar").getByText(/octocat/).waitFor()
  await page.getByLabel("GitHub username").fill("priyanshubishtme")
  await button("Preview profile").click()
  await page.locator(".repoBar").getByText(/priyanshubishtme/).waitFor()
  await page
    .locator("#preview")
    .getByText("Commit Grid", { exact: true })
    .first()
    .waitFor();
  await page.locator(".designWall img").first().waitFor();
  const broken = await page
    .locator(".designWall img")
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
  await button("Customize").click()
  for(const [layout,selector] of [["list","ul a strong"],["cards","td[width]"],["table","th"]]){
    await page.locator(".layoutOptions button").filter({hasText:layout}).click()
    await page.locator("#preview .markdown-body "+selector).first().waitFor()
  }
  await button("Customize").click()
  assert.equal((await page.request.get("/api/refresh-kit")).status(),401)
  await button("Download for GitHub").click()
  const modal=page.locator("dialog.authSheet[open]")
  await modal.getByRole("button",{name:"Sign up"}).click()
  await modal.locator("[name=account]").fill(testAccount)
  await modal.locator("[name=login]").fill("priyanshubishtme")
  await modal.locator("[name=password]").fill(password)
  await modal.getByLabel("Show password").check()
  assert.equal(await modal.locator("[name=password]").getAttribute("type"),"text")
  await modal.getByLabel("Show password").uncheck()
  await modal.locator("form button").click()
  await modal.waitFor({state:"hidden"})
  for(const save of [true,false]){
    const design={kind:"portfolio",slug:"print-ring"}
    const response=await page.request.post("/api/account",{headers:{Origin:new URL(baseURL).origin},data:{action:"shortlist",save,...design}})
    assert.ok(response.ok())
    const shelf=await (await page.request.get("/api/account?view=shortlist")).json()
    assert.deepEqual(shelf.items,save?[design]:[])
  }
  await page.setViewportSize({width:320,height:640})
  const banner=page.locator('#preview .markdown-body img[src*="/api/skin/"]').first()
  const bannerUrl=await banner.getAttribute("src")
  assert.ok(bannerUrl.startsWith("https://") && !bannerUrl.includes("localhost"))
  const setup=page.locator("dialog.publish[open] .zipSteps summary")
  await setup.click()
  await setup.click()
  await page.setViewportSize({width:1440,height:950})
  const zip = await download("Download ZIP for GitHub");
  assert.ok(zip.file(".github/workflows/gitfaces.yml"))
  assert.ok(zip.file("gitfaces/refresh.mjs"))
  assert.match(
    await zip.file("README.md").async("string"),
    /gitfaces\/card-1.svg/,
  );
  assert.match(
    await zip.file("gitfaces/card-1.svg").async("string"),
    /Commit Grid/,
  );
  await page.keyboard.press("Escape");
  await button("Split").click()
  await page.locator(".sideCode pre").first().waitFor()
  await page.goto("/builder?u=priyanshubishtme");
  await button("Mobile canvas").click()
  await page.waitForFunction(()=>document.querySelector(".paper")?.clientWidth<=375)
  await button("Desktop canvas").click()
  await page.locator(".orderCards button").first().click()
  await page.getByLabel("Section title").fill("My work")
  await button("Align right").click()
  await page.locator(".sectionEdit input[type=range]").press("ArrowLeft")
  await page.getByLabel("Caption",{exact:true}).fill("Built in public")
  await button("Check alignment").click()
  await page.locator('#studio-hero div[align="right"] img[width="95%"]').waitFor()
  await page.locator("#studio-hero").getByText("Built in public").waitFor()
  await page.locator(".toolRail").getByRole("button",{name:"Components",exact:true}).click()
  await page.locator(".visualBlocks").getByText("Rover patrol").waitFor()
  await button("Move selected section right").click()
  await page.locator(".orderCards button").nth(1).filter({hasText:"Profile banner"}).waitFor()
  await button("Undo").click()
  await page.locator(".orderCards button").first().filter({hasText:"Profile banner"}).waitFor()
  await button("Redo").click()
  await page.locator(".orderCards button").nth(1).filter({hasText:"Profile banner"}).waitFor()
  await button("Move selected section left").click()
  await button("Edit link buttons").click()
  await page.getByLabel("Label",{exact:true}).fill("My code")
  await page.getByLabel("Title",{exact:true}).fill("Projects")
  await page.locator(".serviceChoices").getByText("Website").click()
  await page.getByLabel("Website URL",{exact:true}).fill("https://example.org/folio")
  await button("Move button up").click()
  const rows=page.locator(".buttonStack>div")
  assert.ok((await rows.nth(1).innerText()).includes("Website"))
  await rows.first().dragTo(rows.last())
  assert.ok((await rows.first().innerText()).includes("Website"))
  assert.ok((await rows.last().innerText()).includes("Projects"))
  await page.locator('#preview a[href="https://example.org/folio"] img').first().waitFor({state:"attached"})
  await button("Download for GitHub").click();
  await page.setViewportSize({width:375,height:812})
  await page.locator("dialog.publish[open] .publishDirect summary").click()
  const prForm=page.locator("dialog.publish[open] .publishDirect form")
  await prForm.waitFor()
  assert.ok(await prForm.evaluate(f=>f.scrollHeight<=f.clientHeight+1 && f.scrollWidth<=f.clientWidth+1))
  await page.locator("dialog.publish[open] .publishDirect summary").click()
  await page.setViewportSize({width:1440,height:950})
  const custom = await download("Download ZIP for GitHub");
  const withButtons=await custom.file("README.md").async("string");
  assert.ok(withButtons.includes('<div align="right">') && withButtons.includes('width="95%"') && withButtons.includes("Built in public"))
  assert.ok(withButtons.includes("label=Projects&message=My+code"));
  assert.ok(withButtons.includes("https://example.org/folio"));
  assert.ok(
    Object.keys(custom.files).filter((path) => path.endsWith(".svg")).length >
      1,
  );
  await page.keyboard.press("Escape");
  await button("Save draft").click()
  await button("Saved").waitFor()
  await page.goto("/builder?u=priyanshubishtme&resume=1")
  await page.locator('#studio-hero div[align="right"] img[width="95%"]').waitFor()
  await page.goto("/builder?tab=import&u=priyanshubishtme");
  await page.locator("input[type=file]").setInputFiles({
    name: "README.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("# Local import check"),
  });
  await button("Add to README").click();
  await button("Code").click();
  assert.match(
    await page.locator("#preview pre:visible").innerText(),
    /Local import check/,
  );
  await button("Design with AI").click();
  await page.locator(".aiPane").waitFor()
  await button("Design with AI").click()
  await page.locator(".aiPane").waitFor({state:"hidden"})
  await button("Design with AI").click()
  const fake = "sk-placeholder-not-a-real-key";
  let calls = 0;
  await page.route("**/api/design", async (route) => {
    calls++;
    assert.equal(route.request().headers().authorization, "Bearer " + fake);
    assert.doesNotMatch(
      route.request().postData(),
      /Local import check|placeholder-not-a-real/,
    );
    await route.fulfill({
      json: {
        name: "Mock design",
        hero: "vinyl-sleeve",
        blocks: ["hero", "snake"],
        role: "Designer",
        phrase: "Explore",
        palette: "dark",
        accent: "green",
      },
    });
  });
  await button("Connect OpenAI").click()
  await page.locator(".aiPane input[type=password]").fill(fake)
  await button("Use key").click()
  await page.locator(".aiPane textarea:visible").fill("Show projects");
  await button("Generate with my key").click();
  await button("Apply layout").click();
  assert.equal(calls, 1);
  await button("Clear key").click();
  assert.equal(await page.locator(".aiPane input[type=password]").inputValue(), "");
  await page.locator(".savedLayouts summary").click();
  await button("Save layout").click();
  assert.ok(
    !(await page.evaluate(
      (token) => JSON.stringify(localStorage).includes(token),
      fake,
    )),
  );
  await button("Download for GitHub").click();
  const art = await download("Download ZIP for GitHub");
  const readme = await art.file("README.md").async("string");
  assert.match(readme, /Local import check/);
  assert.doesNotMatch(readme, /localhost|127\.0\.0\.1|placeholder-not-a-real/);
  assert.match(
    await art.file("gitfaces/card-1.svg").async("string"),
    /MIT License/,
  );
  assert.match(
    await art.file("gitfaces/card-2.svg").async("string"),
    /Contribution snake/,
  );
  await page.goto("/signin");
  await page.getByText("Mock design").first().waitFor();
  await page.goto("/portfolio/template/violet-drift");
  await page.getByRole("link",{name:/Use template/}).click()
  await page.waitForURL(/portfolio\/builder.*u=priyanshubishtme/)
  await page.getByRole("heading",{level:1,name:/Violet Drift @priyanshubishtme/}).waitFor()
  await page.getByText("Appearance & projects",{exact:true}).click()
  await page.getByLabel("Headline style").selectOption("mono")
  await page.getByLabel("Motion",{exact:true}).uncheck()
  await page.locator(".styleKit div input").first().check()
  await page.locator(".quickLooks").getByRole("button",{name:"List"}).click()
  const layoutPicker = page.getByRole("combobox",{name:/Project layout/})
  assert.equal(await layoutPicker.inputValue(),"rows")
  await button("Undo").click()
  await page.waitForFunction(()=>document.querySelector(".quickLooks button:nth-child(2)")?.getAttribute("aria-pressed")==="false")
  await button("Redo").click()
  await page.waitForFunction(()=>document.querySelector(".quickLooks button:nth-child(2)")?.getAttribute("aria-pressed")==="true")
  await layoutPicker.selectOption("spotlight")
  await page.getByLabel("Display name").fill("Studio <Build>")
  await page.getByLabel("GitHub button text").fill("Browse my code")
  await page.getByLabel("Projects heading").fill("Recent experiments")
  await page.getByLabel("Center introduction").check()
  await page.getByLabel("Public email").fill("example@example.org")
  await page.locator(".projectCopy summary").click()
  await page.locator(".projectCopy textarea").first().fill("Edited <summary>")
  await page.waitForFunction(()=>document.querySelector('iframe[title="Portfolio preview"]')?.srcdoc.includes("h1{font-family:monospace}"))
  await page.getByText("Appearance & projects",{exact:true}).click()
  await page
    .getByPlaceholder(/Custom headline/)
    .fill("A custom portfolio headline");
  await button(/Review draft/i).click();
  await button(/Publish options/i).click();
  const site = await download(/Download ZIP/);
  const markup=await site.file("index.html").async("string")
  assert.match(markup,/h1\{font-family:monospace\}/)
  assert.ok(markup.includes('class="grid custom spotlight"'))
  for(const token of ["Studio &lt;Build&gt;","Browse my code","Recent experiments","main{text-align:center}"]) assert.ok(markup.includes(token))
  assert.ok(markup.includes("mailto:example@example.org"))
  assert.ok(markup.includes("Edited &lt;summary&gt;"))
  assert.equal(markup.match(/class="repo-card"/g)?.length,1)
  assert.match(
    await site.file("index.html").async("string"),
    /A custom portfolio headline/,
  );
  // Force the card to finish before the account check. One click must still
  // open the ZIP dialog without a second login.
  let releaseIdentity;
  const identityGate=new Promise(resolve=>{releaseIdentity=resolve});
  const identityRoute="**/api/account?view=identity";
  await page.route(identityRoute,async route=>{
    await identityGate;
    await route.continue();
  });
  await page.goto("/tools/stats?u=priyanshubishtme",{waitUntil:"domcontentloaded"});
  await page.locator(".componentBar").getByText("Heatmap").click()
  await page.locator(".labStage b").getByText("Heatmap").waitFor()
  await page.getByRole("combobox", { name: "Component" }).selectOption("ring");
  await button("dracula").click();
  const svg = await (await page.request.get(new URL(await page.locator(".labStage img").getAttribute("src"), page.url()).href)).text();
  assert.match(svg, /Language wheel/);
  assert.match(svg, /#282a36/);
  await button("Download for GitHub").click();
  await page.getByText("Checking account…").waitFor();
  assert.equal(await page.locator(".authSheet[open]").count(),0);
  releaseIdentity();
  await page.unroute(identityRoute);
  const bundle = await download("Download ZIP for GitHub");
  assert.equal(await bundle.file("gitfaces-components/ring/gitfaces/card-1.svg").async("string"), svg);
  assert.ok(bundle.file(".github/workflows/gitfaces-ring.yml"));
  assert.ok(!bundle.file("README.md"));
  assert.match(
    await bundle.file("gitfaces-components/ring/README.md").async("string"),
    /gitfaces\/card-1.svg/,
  );
  await page.getByRole("button", { name: "Close", exact: true }).click();
  const [studio]=await Promise.all([page.context().waitForEvent("page"),page.getByText("Open in Custom Studio").click()])
  await studio.waitForSelector('img[src*="/widget/ring/"][src*="theme=dracula"]');
  await page.goto("/inspiration?u=priyanshubishtme");
  await page.getByRole("searchbox").fill("cassidoo");
  await page.waitForFunction(()=>document.querySelectorAll(".refCard").length===1 && document.querySelector(".refCard small")?.textContent.includes("cassidoo"));
  const [layout]=await Promise.all([page.context().waitForEvent("page"),page.getByText("Use layout →", { exact: true }).click()])
  await layout.waitForSelector('img[src*="/skin/editorial-zine/"]');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await button("Toggle menu").click();
  await page
    .getByRole("navigation")
    .getByText("Templates", { exact: true })
    .click();
  await page.getByRole("link",{name:"README designs",exact:true}).first().click()
  await page.waitForURL(/\/templates(\?u=priyanshubishtme)?$/);
  const firstCard=page.locator(".designWall button").first()
  await firstCard.waitFor()
  assert.ok(await firstCard.evaluate(e=>e.clientHeight>=102 && e.scrollHeight<=e.clientHeight+1),"Mobile template collapsed")
  await firstCard.click()
  await page.locator("#preview").waitFor()
  for (const url of [
    "/portfolio/builder?u=priyanshubishtme",
    "/portfolio",
    "/pricing",
    "/signin",
    "/tools/github-wrapped",
    "/tools/avatars",
    "/tools/stats",
    "/inspiration",
    "/inspiration?group=Portfolio",
    "/tools/readme-agent",
    "/blog",
    "/learn/portfolio-tutorial",
    "/learn/readme-tutorial",
    "/p/priyanshubishtme",
    "/portfolio/template/the-room",
  ]) {
    const res = await page.goto(url);
    assert.ok(res.ok(), url);
    // Check the signed-in page after React has hydrated, before navigating away.
    await page.locator(".login").filter({hasText:"My profile"}).first().waitFor({state:"attached"});
    if (url.startsWith("/portfolio/builder")) {
      const toggle = page.locator(".previewSwitch");
      await toggle.click();
      await page.locator(".siteStage").waitFor();
      assert.equal(await page.locator(".portfolioWorkspace>aside").isVisible(),false);
      await toggle.click();
      await page.locator(".portfolioWorkspace>aside").waitFor();
      assert.ok(
        await page
          .locator(".steps")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      );
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      url,
    );
  }
  await page.goto("/portfolio?u=priyanshubishtme")
  const results=page.locator("#portfolioResults")
  assert.ok(parseInt(await results.innerText(),10)>=100)
  await page.getByRole("navigation",{name:"Portfolio pages"}).getByText(/Next/).click()
  await page.getByText(/Page 2 of/).waitFor()
  await button("Load more portfolios").click()
  await results.getByText(/Page 2–3 of/).waitFor()
  await page.getByLabel("Sort by",{exact:true}).selectOption("A–Z")
  await results.getByText(/Page 1 of/).waitFor()
  await page.getByPlaceholder("Search portfolios…").fill("Helix Atelier")
  await page.locator('a[href*="/portfolio/template/helix-atelier"]').first().click()
  await page.waitForURL(/portfolio\/template\/helix-atelier/)
  await page.locator('iframe[title="Website preview"]').waitFor()
  await page.waitForFunction(()=>document.querySelector('iframe[title="Website preview"]')?.srcdoc.includes('gf-metal'))
  // Block the remote renderer before hydration and verify the same-origin fallback.
  await page.route(new URL(bannerUrl).origin+"/api/skin/**", route=>route.abort())
  await page.goto("/showcase?u=priyanshubishtme")
  await page.locator('.gfSpace img[src^="/api/skin/"]').first().evaluate(image=>image.decode())
  await page.goto("/templates?u=priyanshubishtme&skin=hiring-brief")
  await page.locator('#preview .markdown-body img[src^="/api/skin/"]').first().evaluate(image=>image.decode())
  await button("Load more designs").click()
  assert.equal(await page.locator(".designWall button").count(),12)
  await page.getByLabel("README page").selectOption("2")
  assert.equal(await page.locator(".designWall button").count(),6)
  await page.goto("/tools/github-wrapped")
  const [poster]=await Promise.all([page.waitForEvent("download"),button("Download PNG").click()])
  const bytes=await readFile(await poster.path())
  assert.equal(bytes.readUInt32BE(0),0x89504e47)
  assert.equal(bytes.readUInt32BE(16),1200)
  assert.equal(bytes.readUInt32BE(20),740)
  await page.goto("/tools/readme-agent")
  await page.getByLabel("Banner style").selectOption("solar-flare")
  await button("Build README live").click()
  await page.locator('#preview img[src*="solar-flare"]').first().waitFor({state:"attached"})
  await page.context().clearCookies()
  await page.goto("/signin?next=%2Fbuilder")
  await modal.locator("[name=account]").fill(testAccount)
  await modal.locator("[name=password]").fill(password)
  await modal.getByRole("button",{name:"Continue"}).click()
  await page.waitForURL(/\/builder$/)
  await page.locator(".orderCards").waitFor()
  assert.deepEqual(errors, []);
  console.log(
    "Desktop and phone checks passed, including automatic 3D scene, search, previews and ZIP exports.",
  );
} finally {
  await browser.close();
  if((await import("node:fs")).existsSync(".env.local")) process.loadEnvFile(".env.local")
  if(process.env.DATABASE_URL){
    const {neon}=await import("@neondatabase/serverless")
    const sql=neon(process.env.DATABASE_URL)
    await sql.query("DELETE FROM users WHERE account=$1",[testAccount])
  }else{
  const db=new DatabaseSync(join(process.env.GITFACES_DATA_DIR||".gitfaces-cache","workspace.sqlite"),{readOnly:false})
  db.exec("PRAGMA foreign_keys=ON")
  db.prepare("DELETE FROM users WHERE account=?").run(testAccount)
  db.close()
  }
}
