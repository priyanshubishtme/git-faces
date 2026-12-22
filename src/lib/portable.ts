import type { ProfileData } from "./types.ts";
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

export function needsFallback(origin: string) {
  if (!origin) return false;
  const url = new URL(origin);
  return url.protocol !== "https:" || !url.hostname.includes(".") ||
    /(?:^|\.)(localhost|local|internal|test)$|^\d+\.\d+\.\d+\.\d+$/i.test(url.hostname);
}

// GitHub cannot fetch local SVG endpoints. Only rewrite generated image blocks.
// ZIP exports use portable() instead and preserve the original assets.
export function exportCode(markdown: string, origin: string, profile: ProfileData) {
  if (!needsFallback(origin)) return markdown;
  const p = profile, c = p.contributions;
  const line = (s:string) => '<p align="center"><strong>'+s+'</strong></p>';
  return markdown.replace(/<p align="center">\s*(?:<picture>\s*(?:<source[^>]*>\s*)*)?<img\b[^>]*>\s*(?:<\/picture>\s*)?<\/p>/gi, block => {
    const src = block.match(/\bsrc="([^"]+)"/)?.[1];
    if (!src?.startsWith(origin + "/api/")) return block;
    const url = new URL(src);
    const match = url.pathname.match(/^\/api\/(skin|widget)\/([\w-]+)\/([\w-]+)\.svg$/);
    if (!match || match[3].toLowerCase() !== p.login.toLowerCase()) return block;
    const [,kind,id] = match;
    if (kind === "skin" && !id.startsWith("insight-")) {
      const colors:Record<string,string> = {cyan:"036987",green:"11684d",purple:"6537ad",copper:"a44520",red:"a12f46",slate:"35465d"};
      const color = colors[url.searchParams.get("accent")||""] || colors.slate;
      const type = /terminal|pixel|grid/.test(id)?"rect":/orbit|city|night/.test(id)?"venom":"waving";
      const query = new URLSearchParams({type,color,height:"170",section:"header",text:p.login,fontSize:String(Math.min(52,Math.floor(1100/p.login.length))),fontColor:"ffffff"});
      return '<p align="center"><img width="100%" alt="@'+p.login+'" src="https://capsule-render.vercel.app/api?'+query+'" /></p>';
    }
    if (id === "typing") return line((url.searchParams.get("text")||p.login).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"));
    if (id==="ring" || id==="languages") return line(p.languages.slice(0,6).map(l=>l.name+" "+l.percent+"%").join(" · ") || "No public language data");
    if (id==="pin" || id==="spotlight") return p.repos.filter(r=>!url.searchParams.has("repo")||r.name===url.searchParams.get("repo")).slice(0,id==="pin"?1:3).map(r=>"["+r.name+"](https://github.com/"+p.login+"/"+r.name+") · ★ "+r.stars+" · "+r.forks+" forks").join("\n\n");
    if (id==="streak" || id==="insight-city") return line(c.currentStreak+" day streak · "+c.bestStreak+" day best · "+c.activeDays+" active days");
    if (["rhythm","heatmap","snake","pulse","insight-signal"].includes(id)) return line(c.days.slice(-7).reduce((sum,d)=>sum+d.count,0)+" contributions this week (last 7 days) · "+c.total+" in the last year");
    if (id==="insight-spectrum") return line(c.total+" contributions · "+c.activeDays+" active days · "+c.bestStreak+" day best streak");
    return line(p.publicRepos+" public repositories · ★ "+p.totalStars+" · "+p.followers+" followers · "+c.total+" contributions");
  });
}
