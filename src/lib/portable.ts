
export function portable(markdown: string, origin: string) {
  const files = new Map<string, string>();
  const local = markdown.replace(
    /(src|srcset)="([^"]+)"/g,
    (attribute, key: string, src: string) => {
      if(src.startsWith(svgOrigin+"/api/")) src=origin+src.slice(svgOrigin.length);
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

  return {
    files,
    markdown: local.replace(
      "[GitFaces](" + origin + ")",
      "[GitFaces](https://github.com/priyanshubishtme/git-faces)",
    ),
  };
}

export const svgOrigin = process.env.NEXT_PUBLIC_SVG_ORIGIN || "https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech";

// Replace generated image attributes only. Keep imported links and prose intact.
export function exportCode(markdown: string, origin: string) {
  if(!origin)return markdown;
  return markdown.replace(/\b(src|srcset)="([^"]+)"/gi,(tag,attr,src)=>{
    if(!src.startsWith(origin+"/api/"))return tag;
    const url=new URL(src);
    if(!/^\/api\/(skin|widget)\/[\w-]+\/[\w-]+\.svg$/.test(url.pathname))return tag;
    return attr+'="'+svgOrigin+url.pathname+url.search+'"';
  });
}

export function componentEmbed(id: string) {
  return "![GitFaces " + id + "](./gitfaces-components/" + id + "/gitfaces/card-1.svg)";
}
