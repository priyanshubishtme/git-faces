import { portable } from "./portable.ts";
import JSZip from "jszip";

export async function readmeBundle(
  markdown: string,
  origin: string,
  load: (url: string) => Promise<string>,
  refresh?: { username: string; kit: Record<string, string> },
) {
  const zip = new JSZip();
  const { files, markdown: local } = portable(markdown, origin);
  if (files.size > 80) throw Error("Too many assets");
  await Promise.all(
    Array.from(files, async ([url, path]) => {
      const svg = await load(url);
      if (!/<svg[\s>]/.test(svg)) throw Error("Invalid artwork");
      zip.file(path, svg);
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
      zip.file(path, source);
    }
    zip.file(
      "gitfaces/design.json",
      JSON.stringify({ username: refresh.username, images }, null, 2),
    );
  }
  zip.file("README.md", local);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
