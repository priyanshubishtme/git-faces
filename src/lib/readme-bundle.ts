import JSZip from "jszip";

export async function readmeBundle(
  markdown: string,
  origin: string,
  load: (url: string) => Promise<string>,
) {
  const zip = new JSZip();
  const files = new Map<string, string>();
  const local = markdown.replace(
    /(src|srcset)="([^"]+)"/g,
    (attribute, key: string, src: string) => {
      if (
        !src.startsWith(origin + "/api/skin/") &&
        !src.startsWith(origin + "/api/widget/")
      )
        return attribute;
      const url = new URL(src);
      if (
        url.origin !== origin ||
        !/^\/api\/(skin|widget)\/[\w-]+\/[\w-]+\.svg$/.test(url.pathname)
      )
        return attribute;
      if (!files.has(src))
        files.set(src, "gitfaces/card-" + (files.size + 1) + ".svg");
      return key + '="' + files.get(src) + '"';
    },
  );
  await Promise.all(
    Array.from(files, async ([url, path]) => {
      const svg = await load(url);
      if (!/<svg[\s>]/.test(svg)) throw Error("Invalid artwork");
      zip.file(path, svg);
    }),
  );
  zip.file(
    "README.md",
    local.replace(
      "[GitFaces](" + origin + ")",
      "[GitFaces](https://github.com/priyanshubishtme/git-faces)",
    ),
  );
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
