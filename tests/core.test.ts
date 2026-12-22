import assert from "node:assert/strict";
import test from "node:test";
import {computeContributionStats} from "../src/lib/profile-metrics.ts"
import { rewriteCopyByToneAndGoal } from "../src/lib/portfolio-generator.ts";
import { buildSampleProfile } from "./profile-fixture.ts";
import { renderReadmeSkinSvg } from "../src/lib/svg-skins.ts";
import { renderWidgetSvg, type WidgetType } from "../src/lib/svg-widgets.ts";
import { computeMatchScore, README_SKINS } from "../src/lib/skin-catalog.ts";
import { escapeXml, sanitizeUsername } from "../src/lib/utils.ts";

test("sanitizeUsername strips @ and unsafe characters", () => {
  assert.equal(sanitizeUsername(" @priyanshu-bisht!! "), "priyanshu-bisht");
  assert.equal(sanitizeUsername("../../etc"), "etc");
});

test("escapeXml prevents XSS injection", () => {
  const escaped = escapeXml(`<script>alert("x")</script>`);
  assert.equal(escaped.includes("<script>"), false);
  assert.equal(escaped.includes("&lt;script&gt;"), true);
});

test("computeContributionStats calculates streaks accurately", () => {
  const stats = computeContributionStats([
    { date: "2026-12-16", count: 0 },
    { date: "2026-12-17", count: 2 },
    { date: "2026-12-18", count: 5 },
    { date: "2026-12-19", count: 1 },
    { date: "2026-12-20", count: 3 },
  ]);
  assert.equal(stats.total, 11);
  assert.equal(stats.activeDays, 4);
  assert.equal(stats.bestStreak, 4);
  assert.equal(stats.currentStreak, 4);
  assert.equal(stats.busiestDay?.count, 5);
});

test("renderReadmeSkinSvg renders valid XSS-safe SVG without scripts for every README skin", () => {
  const profile = buildSampleProfile("attacker");
  profile.name = `<img src=x onerror=alert(1)>`;
  profile.bio = `<script>alert("xss")</script>`;

  for (const skin of README_SKINS) {
    const svg = renderReadmeSkinSvg(skin.slug, profile, "dark", "copper");
    assert.ok(svg.startsWith("<svg"), `${skin.slug} should start with <svg`);
    assert.ok(svg.endsWith("</svg>"), `${skin.slug} should end with </svg>`);
    assert.equal(svg.includes("<script"), false, `${skin.slug} must not contain <script>`);
    assert.equal(svg.includes("<img"), false, `${skin.slug} must escape raw <img> tags`);
    assert.ok(svg.includes("&lt;img"), `${skin.slug} should contain XML-escaped name text`);
  }
});

test("computeMatchScore stays within 0..98 range", () => {
  const profile = buildSampleProfile("octocat");
  for (const skin of README_SKINS) {
    const score = computeMatchScore(skin, profile);
    assert.ok(score >= 0 && score <= 98);
  }
});

test("renderWidgetSvg renders valid XSS-safe SVG for every widget type", () => {
  const profile = buildSampleProfile("octocat");
  profile.name = `<script>bad()</script>`;
  const types: WidgetType[] = ["stats", "streak", "languages", "typing", "heatmap", "trophies"];
  for (const t of types) {
    const svg = renderWidgetSvg(t, profile, { palette: "dark", accent: "copper", text: `<img onerror=x>` });
    assert.ok(svg.startsWith("<svg"), `${t} should start with <svg`);
    assert.ok(svg.endsWith("</svg>"), `${t} should end with </svg>`);
    assert.equal(svg.includes("<script"), false, `${t} must not contain raw <script>`);
    assert.equal(svg.includes("<img"), false, `${t} must not contain raw <img>`);
  }
});

test("rewriteCopyByToneAndGoal preserves full name when name starts with 'The '", () => {
  const profile = buildSampleProfile("octocat");
  profile.name = "The Octocat";
  profile.bio = undefined;
  const copy = rewriteCopyByToneAndGoal(profile, "premium", "open-source");
  assert.ok(copy.intro.startsWith("The Octocat turns"), `Unexpected intro: ${copy.intro}`);
});
