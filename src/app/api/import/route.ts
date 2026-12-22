import type { NextRequest } from "next/server";
export async function GET(request: NextRequest) {
  const branch=request.nextUrl.searchParams.get("ref")||""
  const raw = (request.nextUrl.searchParams.get("repo") || "")
    .trim()
    .replace(/^https:\/\/github\.com\//i, "")
    .replace(/\/$/, "")
    .replace(/^@/, "");
  const [owner, repo = owner, ...extra] = raw.split("/");
  function error(message: string, status = 400) {
    return Response.json({ error: message }, { status });
  }
  if (
    branch.length>180 || /[\r\n]/.test(branch)||extra.length ||
    !/^([a-z0-9]+-)*[a-z0-9]+$/i.test(owner) ||
    owner.length > 39 ||
    !/^[a-z0-9._-]{1,100}$/i.test(repo) ||
    /^\.+$/.test(repo)
  )
    return error("Enter a username or owner/repository.");
  try {
    let response = await fetch(
      "https://api.github.com/repos/" + owner + "/" + repo + "/readme"+(branch?"?ref="+encodeURIComponent(branch):""),
      {
        headers: {
          Accept: "application/vnd.github.raw+json",
          "User-Agent": "GitFaces",
        },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      },
    );
    if (response.status === 403 || response.status === 429 || response.status>=500) {
      // Only fetch public root README files, without forwarding cookies or credentials.
      const ref=branch||"HEAD"
      const segments=ref.split("/")
      if(segments.some(part=>!part||part==="."||part===".."||part.includes("\\")))
        return error("Enter a valid branch name.")
      const root="https://raw.githubusercontent.com/"+owner+"/"+repo+"/"+segments.map(encodeURIComponent).join("/")+"/"
      const signal=AbortSignal.timeout(9000)
      for(const name of ["README.md","readme.md","README.rst","README"]){
        const file=await fetch(root+name,{redirect:"error",cache:"no-store",signal})
        if(file.ok){response=file;break}
        if(file.status!==404)break
      }
    }
    if (response.status === 403 || response.status === 429)
      return error(
        "GitHub limit reached, try later. You can open a local file instead.",
        429,
      );
    if (!response.ok || !response.body)
      return error(
        "No public README found. Check the name or open a file.",
        404,
      );
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = "",
      size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 100000) {
        await reader.cancel();
        return error("README exceeds 100 KB.", 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    return Response.json(
      { text: text + decoder.decode() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return error("Unable to import right now. Try a local file.", 502);
  }
}
