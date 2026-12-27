import {requireAccount} from "@/lib/access"
import type {NextRequest} from "next/server"
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COMMUNITY } from "@/lib/community";
export const dynamic = "force-dynamic";
export async function GET(request:NextRequest) {
  const denial=await requireAccount(request)
  if(denial)return denial

  const files: Record<string, string> = {};
  const read = (path: string) =>
    readFileSync(join(process.cwd(), path), "utf8");
  if(new URL(request.url).searchParams.get("file")==="workflow"){
    return new Response(read("refresh/gitfaces.yml"),{headers:{"Content-Type":"application/yaml","Content-Disposition":'attachment; filename="gitfaces.yml"'}})
  }
  for (const name of [
    "github","projects","banner-series","collections","print-collection","kinetic-art","data-stories","atlas",
    "calendar",
    "profile-metrics",
    "activity-art",
    "chart-cards","live-panels",
    "stats-themes",
    "svg-skins",
    "svg-widgets",
    "community",
    "community-render",
    "palettes",
    "types",
    "utils",
  ]) {
    const path = "src/lib/" + name + ".ts";
    const source = read(path);
    files["gitfaces/" + path] =
      name === "utils"
        ? source.slice(source.indexOf("export function formatCompact"))
        : source;
  }
  for (const file of ["LICENSE", ...COMMUNITY.map((c) => c.slug + ".svg")]) {
    const path = "src/artwork/" + file;
    files["gitfaces/" + path] = read(path);
  }
  files["gitfaces/LICENSE-stats.txt"] = read("LICENSE-stats.txt");
  files["gitfaces/package.json"] = JSON.stringify({
    type: "module",
    private: true,
  });
  files["gitfaces/refresh.mjs"] = read("refresh/refresh.mjs");
  files[".github/workflows/gitfaces.yml"] = read("refresh/gitfaces.yml");
  if (new URL(request.url).searchParams.get("mode") === "component") {
    files[".github/workflows/gitfaces.yml"] = read("refresh/component.yml");
  }
  return Response.json(files, { headers: { "Cache-Control": "private, no-store" } });
}
