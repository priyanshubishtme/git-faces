import { portable } from "./portable.ts";
import JSZip from "jszip";

export async function readmeBundle(
  markdown: string,
  origin: string,
  load: (url: string) => Promise<string>,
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
  zip.file("README.md", local);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
