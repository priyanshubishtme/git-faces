import assert from "node:assert/strict";
import test from "node:test";
import { cards, type CardId } from "../src/lib/chart-cards.ts";
import { statsThemes } from "../src/lib/stats-themes.ts";
import { renderWidgetSvg } from "../src/lib/svg-widgets.ts";
import { buildSampleProfile } from "../src/lib/sample-profile.ts";
import { profileLayouts } from "../src/lib/profile-layouts.ts";
import { design } from "../src/lib/design.ts";
const p = buildSampleProfile("octocat");
test("Every source layout has a supported banner and unique blocks", () => {
  for (const { layout } of profileLayouts) design.parse(layout);
});
test("Every stats palette renders each card", () => {
  for (const [theme, [bg]] of Object.entries(statsThemes)) {
    for (const id of Object.keys(cards) as CardId[]) {
      const svg = renderWidgetSvg(id, p, { theme });
      assert.ok(svg.includes(bg), id + " " + theme);
      assert.doesNotMatch(svg, /NaN|undefined|<script|Infinity/);
    }
  }
});
test("Estimates and repository labels survive export", () => {
  const live = {
    ...p,
    source: "live" as const,
    contributions: { ...p.contributions, estimated: true },
  };
  assert.match(renderWidgetSvg("overview", live), /Estimated/);
  const repo = { ...p.repos[0], name: "<test>", description: "<script>" };
  const pin = renderWidgetSvg(
    "pin",
    { ...live, repos: [repo] },
    { repo: repo.name },
  );
  assert.match(pin, /&lt;test&gt;/);
  assert.doesNotMatch(pin, /<script>|Sample data/);
});
