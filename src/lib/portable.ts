export function portable(markdown: string, origin: string) {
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

  return {
    files,
    markdown: local.replace(
      "[GitFaces](" + origin + ")",
      "[GitFaces](https://github.com/priyanshubishtme/git-faces)",
    ),
  };
}
export function exportCode(markdown: string, origin: string) {
  return origin.startsWith("http://")
    ? portable(markdown, origin).markdown
    : markdown;
}
