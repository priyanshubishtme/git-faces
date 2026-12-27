import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import { buildSampleProfile } from "./profile-fixture.ts";
import { buildStaticPortfolioHtml } from "../src/lib/portfolio-generator.ts";
import { readmeBundle } from "../src/lib/readme-bundle.ts";
import { PORTFOLIO_SKINS, README_SKINS } from "../src/lib/skin-catalog.ts";
import { renderReadmeSkinSvg } from "../src/lib/svg-skins.ts";
import { portfolioStyles } from "../src/lib/portfolio-styles.ts";

import { rooms } from "../src/lib/rooms.ts";
import { panelKeys } from "../src/lib/live-panels.ts";
import { renderWidgetSvg } from "../src/lib/svg-widgets.ts";
import { storiesMeta } from "../src/lib/data-stories.ts";
import { exhibitions } from "../src/lib/exhibitions.ts";
import { recipe } from "../src/lib/collections.ts";
import { buildReadmeMarkdown } from "../src/lib/readme-markdown.ts";
import { stillSvg } from "../src/lib/still.ts";

const profile = buildSampleProfile("octocat");
test("Every theme exports custom text, escapes HTML and omits hidden sections", () => {
  for (const { slug } of PORTFOLIO_SKINS) {
    assert.ok(portfolioStyles(slug));
    const html = buildStaticPortfolioHtml({
      slug,
      profile,
      customHeadline: "A&B",
      customIntro: "<test>",
      availability: "On sabbatical",
      showStats: false,
      showRepos: false,
      showLanguages: false,
    });
    assert.match(html, /A&amp;B/);
    assert.match(html, /&lt;test&gt;/);
    assert.match(html, /On sabbatical/);
    assert.doesNotMatch(html, /<section/);
  }
});
test("Standalone README includes local artwork once for repeated references", async () => {
  const origin = "http://localhost:3000";
  const src = origin + "/api/skin/commit-grid/octocat.svg?palette=dark";
  const md =
    '<img src="' +
    src +
    '"><source srcset="' +
    src +
    '"><img src="https://example.org/logo.svg">';
  let calls = 0;
  const bytes = await readmeBundle(md, origin, async (url) => {
    assert.equal(url, src);
    calls++;
    return "<svg />";
  });
  const zip = await JSZip.loadAsync(bytes);
  assert.equal(calls, 1);
  assert.equal(
    await zip.file("README.md")!.async("string"),
    md.replaceAll(src, "gitfaces/card-1.svg"),
  );
  assert.equal(
    await zip.file("gitfaces/card-1.svg")!.async("string"),
    "<svg />",
  );
});
test("SVG comments conform to XML", () => {
  for (const skin of README_SKINS) {
    const svg = renderReadmeSkinSvg(skin.slug, profile, "dark", "copper");
    for (const match of svg.matchAll(/<!--([\s\S]*?)-->/g))
      assert.doesNotMatch(match[1], /--|-$/, skin.slug);
  }
});
test("The illustrated banners accept palette and accent changes",()=>{
 for(const slug of ["alpine-dawn","spectral-twist","night-transit","contribution-tide","carbon-print","lunar-archive","index-sheet","block-garden"]){
 const light=renderReadmeSkinSvg(slug,profile,"light","green")
 assert.notEqual(light,renderReadmeSkinSvg(slug,profile,"dark","green"))
 assert.notEqual(light,renderReadmeSkinSvg(slug,profile,"light","red"))
 }
})

test("Each gallery design exports its artwork, activity and selectable repositories", () => {
  for (const {slug} of README_SKINS) {
    const {sections,layout,type} = recipe(slug);
    const options = {profile, slug, layout, sections, palette:"dark", accent:"cyan"} as const;
    const md = buildReadmeMarkdown(options);
    assert.ok(md.includes("/api/skin/" + slug + "/octocat.svg"));
    assert.ok(md.includes("/api/skin/insight-" + type + "/octocat.svg"));
    assert.ok(md.includes("gitfaces:projects " + layout));
    const banner = buildReadmeMarkdown({...options, sections:["hero"]});
    assert.doesNotMatch(banner, /About|gitfaces:projects|insight-/);
  }
});

test("Static SVG exports disable CSS and remove both forms of SMIL", () => {
  const svg = stillSvg('<svg><animate dur="2s"/><animateTransform dur="1s"></animateTransform><rect/></svg>');
  assert.doesNotMatch(svg, /<animate/);
  assert.match(svg, /<rect\/>/);
  assert.match(svg, /animation:none/);
});

import {exportCode,svgOrigin} from "../src/lib/portable.ts";
test("Copy always points to the hosted renderer with the original design and metrics",()=>{
  const origin="http://localhost:3150";
  const combos=new Set<string>();
  for(const {slug} of README_SKINS){
    const {sections,layout}=recipe(slug);
    const md=buildReadmeMarkdown({profile,baseUrl:origin,slug,sections,layout,palette:"dark",accent:"purple"});
    combos.add(sections.join(","));
    const widgets=sections.filter(s=>["rover","moth","skyline","delta","dispatch","compare","calendar","current","stats","streak","ring","rhythm","overview","pin","pulse","cadence","reach","languages","snake","heatmap","spotlight","trophies"].includes(s));
    assert.ok(widgets.length,slug);
    assert.deepEqual(Array.from(md.matchAll(/\/api\/widget\/([\w-]+)\//g),m=>m[1]),widgets,slug);
    const code=exportCode(md,origin);
    assert.doesNotMatch(code,/localhost|gitfaces\/card-/);
    assert.equal(code,md.replaceAll(origin,svgOrigin));
    const hosted=md.replaceAll(origin,"https://example.org");
    assert.equal(exportCode(hosted,"https://example.org"),code);
  }
  assert.ok(combos.size>=12);
});
test("Copy converts dark and light source sets together",()=>{
  const origin="https://localhost:3000";
  const img=origin+"/api/skin/orbit-lab/octocat.svg";
  const md='<p align="center"><picture><source srcset="'+img+'?palette=dark" /><img src="'+img+'"/></picture></p>';
  const code=exportCode(md,origin);
  assert.doesNotMatch(code,/localhost/);
  assert.equal(code,md.replaceAll(origin,svgOrigin));
});

test("Reimported live Markdown bundles its original design without fetching arbitrary hosts",async()=>{
  const base="http://localhost:3150"
  const md=buildReadmeMarkdown({profile,slug:"prism-steps",sections:["hero","cadence"],palette:"jewel",accent:"cyan"})
  const srcs:string[]=[]
  const bytes=await readmeBundle(md+'<img src="https://example.org/api/skin/foo/test.svg" />',base,async src=>{srcs.push(src);return "<svg />"})
  assert.equal(srcs.length,2)
  assert.ok(srcs.every(url=>url.startsWith(base+"/api/")))
  const zip=await JSZip.loadAsync(bytes)
  const code=await zip.file("README.md")!.async("string")
  assert.ok(code.includes("gitfaces/card-2.svg")&&code.includes("https://example.org"))
})

test("Both galleries keep 200 distinct routes and every new design renders its own art", () => {
  for (const catalog of [README_SKINS, PORTFOLIO_SKINS]) {
    assert.ok(catalog.length >= 200);
    assert.equal(new Set(catalog.map(item=>item.slug)).size, catalog.length);
    assert.equal(new Set(catalog.map(item=>item.name)).size, catalog.length);
  }
  const artworks=new Set<string>();
  for (const skin of PORTFOLIO_SKINS) {
    const site=buildStaticPortfolioHtml({slug:skin.slug,profile});
    const study=site.match(/<div class="exhibit"[^>]*>([\s\S]*?)<\/div>/);
    if(study)artworks.add(study[1]);
  }
  assert.equal(artworks.size,66);
  const banners=README_SKINS.map(s=>renderReadmeSkinSvg(s.slug,profile,s.previewTheme,recipe(s.slug).accent));
  assert.equal(banners.filter(svg=>svg.includes("gf-metal")).length,38);
});

test("Showcase designs retain distinct sections, titles and links through export",()=>{
  assert.equal(storiesMeta.length,100);
  assert.equal(exhibitions.length,100);
  const orders=new Set<string>();
  for(const {slug,previewTheme} of storiesMeta){
    const {sections,accent,layout,type}=recipe(slug);
    orders.add(sections.join(","));
    const md=buildReadmeMarkdown({profile,slug,sections,palette:previewTheme,accent,layout});
    assert.ok(md.includes("/api/skin/"+slug+"/octocat.svg"),slug);
    assert.ok(md.includes("/api/skin/insight-"+type+"/octocat.svg"),slug);
    assert.ok(!md.includes("localhost"));
    if(sections.includes("social"))assert.ok(md.includes("### Contact"));
    if(sections.includes("skills"))assert.ok(md.includes("### Skills"));
  }
  assert.equal(orders.size,storiesMeta.length);
  const titles=new Set<string>();
  for(const {slug} of exhibitions){
    const html=buildStaticPortfolioHtml({profile,slug});
    const title=html.match(/<h1>(.*?)<\/h1>/)?.[1];
    assert.ok(title,slug);
    titles.add(title);
    const hidden=buildStaticPortfolioHtml({profile,slug,showRepos:false,hideArt:true});
    for(const project of profile.repos)assert.ok(!hidden.includes(project.url),slug);
  }
  assert.equal(titles.size,exhibitions.length);
});

test("Every showcase banner distinguishes commits from calendar activity", () => {
  const stats = { ...profile.contributions, commits: undefined, publicCommits30: 77 };
  for (const {slug,previewTheme} of storiesMeta) {
    const draw = (contributions: typeof profile.contributions) =>
      renderReadmeSkinSvg(slug,{ ...profile, contributions },previewTheme,recipe(slug).accent);
    const svg = draw(stats);
    assert.ok(svg.includes("Public repos") && svg.includes("Public commits · 30d"),slug);
    assert.ok(svg.includes(">77<") && svg.includes("Contributions · "),slug);
    assert.ok(draw({ ...stats, commits: 123 }).includes("Commit contributions"),slug);
    const unknown = draw({ ...stats, publicCommits30: undefined, days: [] });
    assert.ok(unknown.includes("History unavailable") && !unknown.includes("Public commits"),slug);
  }
  for (const id of panelKeys) {
    const empty = { ...profile, repos: [], contributions: { ...stats, days: [] } };
    assert.doesNotMatch(renderWidgetSvg(id,empty),/NaN|undefined|Infinity/,id);
  }
});

test("Spatial rooms export their actual geometry and respect hidden artwork", () => {
  const models = rooms.filter(room=>room.style==="3D");
  assert.equal(models.length,21);
  for (const {slug} of models) {
    const html = buildStaticPortfolioHtml({profile,slug});
    assert.ok(html.includes('class="volume"') && html.includes("preserve-3d"),slug);
    assert.doesNotMatch(html,/<script/i);
    assert.ok(!buildStaticPortfolioHtml({profile,slug,hideArt:true}).includes('class="volume"'),slug);
  }
});
