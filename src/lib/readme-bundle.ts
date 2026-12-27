import { portable, componentEmbed } from "./portable.ts";
import JSZip from "jszip";

export async function buildReadmeFiles(
  markdown: string,
  origin: string,
  load: (url: string) => Promise<string>,
  refresh?: { username: string; kit: Record<string, string> },
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const { files, markdown: local } = portable(markdown, origin);
  if (files.size > 80) throw Error("Too many assets");
  await Promise.all(
    Array.from(files, async ([url, path]) => {
      const svg = await load(url);
      if (!/<svg[\s>]/.test(svg)) throw Error("Invalid artwork");
      out[path] = svg;
    }),
  );
  if (refresh) {
    const images = Array.from(files, ([src, path]) => ({
      path,
      src: src.slice(origin.length),
    }));
    for (const [path, source] of Object.entries(refresh.kit)) {
      if (
        path.includes("src/artwork/") &&
        path.endsWith(".svg") &&
        !images.some((i) =>
          i.src.startsWith(
            "/api/skin/" + path.split("/").pop()!.slice(0, -4) + "/",
          ),
        )
      )
        continue;
      out[path] = source;
    }
    out["gitfaces/design.json"] = JSON.stringify(
      { username: refresh.username, images },
      null,
      2,
    );
  }
  out["README.md"] = local;
  return out;
}

export async function readmeBundle(
  markdown: string,
  origin: string,
  load: (url: string) => Promise<string>,
  refresh?: { username: string; kit: Record<string, string> },
) {
  return zipFiles(await buildReadmeFiles(markdown, origin, load, refresh));
}

export async function zipFiles(entries: Record<string,string>) {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(entries)) {
    zip.file(path, content);
  }
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export function componentFiles(
  id: string,
  entries: Record<string,string>,
  daily: boolean,
): Record<string,string> {
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(id) || !entries["gitfaces/card-1.svg"] || entries["gitfaces/card-2.svg"])
    throw Error("Choose a single component to export.");
  const folder = "gitfaces-components/" + id;
  const workflow = ".github/workflows/gitfaces-" + id + ".yml";
  const out: Record<string,string> = {};
  for (const [path, content] of Object.entries(entries)) {
    if (path === ".github/workflows/gitfaces.yml") {
      if (daily && content.includes("__CARD__")) out[workflow] = content.replaceAll("__CARD__", id);
    } else if (path === "README.md" || path.startsWith("gitfaces/")) {
      out[folder + "/" + path] = content;
    }
  }
  if (daily && (!out[workflow] || !out[folder+"/gitfaces/refresh.mjs"]))
    throw Error("Missing component workflow. Reload and retry.");
  out[folder + "/INSTALL.md"] = [
    "# Add " + id + " to your profile",
    "Extract this archive at your repository root. It leaves the root README untouched.",
    "Paste this line into your root README.md and commit the extracted folders.",
    "```md", componentEmbed(id), "```",
    daily ? "Include the hidden file " + workflow + ". From Actions run Refresh GitFaces " + id + " once. It refreshes daily at 04:27 UTC with contents write permission." :
      "This snapshot stays fixed until you replace the image.",
    "A second export of the same component replaces its previous settings."
  ].join("\n\n");
  return out;
}
