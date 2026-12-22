import { portable } from "./portable.ts";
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
  const zip = new JSZip();
  const entries = await buildReadmeFiles(markdown, origin, load, refresh);
  for (const [path, content] of Object.entries(entries)) {
    zip.file(path, content);
  }
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
