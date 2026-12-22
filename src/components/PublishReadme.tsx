"use client";
import {useAccess} from "./Access"
import { portable,exportCode } from "@/lib/portable";
import { useRef, useState } from "react";
import { Github, Download, X } from "lucide-react";

export function PublishReadme({
  username,
  markdown,

  label="Export README",
}: {
  username: string;
  markdown: string;
  label?:string;
}) {
  const {session,ask}=useAccess()
  const [copied,markCopied]=useState(false)
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState({
    count: 0,
    external: false,
    local: false,
  });
  function open() {
    if(!session?.account){ask("login",reviewExport);return}
    reviewExport()
  }
  function reviewExport(){
    markCopied(false)
    const preview = portable(markdown, location.origin);
    setReview({
      count: preview.files.size,
      external: /<img[^>]+src="https?:|!\[[^\]]*\]\(https?:/i.test(
        preview.markdown,
      ),
      local: /https?:\/\/(localhost|127\.0\.0\.1)[:/]/i.test(preview.markdown),
    });
    dialog.current?.showModal();
  }
  const [daily,auto]=useState(true)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function bundle() {
    setBusy(true);
    setError(false);
    try {
      const { readmeBundle } = await import("@/lib/readme-bundle");
      const refresh=daily?{username,kit:await fetch("/api/refresh-kit").then(async res=>{
        if(!res.ok)throw Error()
        return res.json()
      })}:undefined
      const bytes = await readmeBundle(
        markdown,
        location.origin,
        async (url) => {
          const res = await fetch(url);
          if (!res.ok) throw Error();
          return res.text();
        },refresh,
      );
      const link = document.createElement("a");
      link.download = username + "-readme.zip";
      link.href = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button type="button" onClick={open} className="btn-green">
        <Github size={16} />
        {label}
      </button>
      <dialog className="publish" aria-labelledby="guideTitle" ref={dialog}>
        <div className="flex justify-between items-center">
          <h2 id="guideTitle" className="text-2xl">
            Export your README
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <section className="liveCopy">
          <b>Live images on GitHub</b>
          <p>Paste once into README.md. The graphics refresh from public GitHub data when viewed. Text stays as copied.</p>
          <button className="btn-primary" type="button" onClick={async()=>{
            const code=exportCode(markdown,location.origin)
            try{await navigator.clipboard.writeText(code);markCopied(true)}catch{window.prompt("Copy Markdown",code)}
          }}>{copied?"Copied ✓":"Copy live README"}</button>
        </section>
        <details className="zipSteps"><summary>Optional ZIP setup and files</summary>
        <label className="daily"><input type="checkbox" checked={daily} onChange={e=>auto(e.target.checked)}/><span><strong>Update daily with GitHub Actions</strong><br/>Refresh GitFaces artwork and generated statistics in your repository. No personal key or GitFaces hosting required.</span></label>
        <div className="mt-4 text-sm">
          <strong>Review your export</strong>
          <div>README.md · {review.count} local SVG files</div>
          {review.external && (
            <div>
              Some images use external services. Check their links and
              permissions.
            </div>
          )}
          {review.local && (
            <p role="alert">
              A localhost link remains in your text. Replace it before
              publishing.
            </p>
          )}
        </div>
        <pre className="my-3 rounded-xl bg-zinc-900 text-white p-4 text-xs overflow-auto">{[username+"/"+username,"├── README.md","├── gitfaces/",daily?"└── .github/workflows/gitfaces.yml":""].join("\n")}</pre>
        <ol className="list-decimal pl-5 grid gap-3 my-5 text-sm">
        <li>Extract the ZIP. Review the files before replacing an existing README.</li>
        <li>When ready, add the contents to the root of <b>{username}/{username}</b> on the default branch. {daily&&"Include the hidden .github folder."}</li>
        <li>{daily?"Allow Actions to write repository contents. The workflow checks daily at 04:17 UTC and commits changed files. Run Refresh GitFaces manually for an immediate check.":"This export is a snapshot. Export again to refresh it."}</li>
        </ol>
        </details>
        {error && (
          <p role="alert">
            Could not download artwork. Check your connection and try again.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" disabled={busy} onClick={bundle}>
            <Download size={16} />
            {busy ? "Preparing files…" : "Download ZIP"}
          </button>
          <a
            href={"https://github.com/" + username + "/" + username}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            Open repository ↗
          </a>
        </div>
      </dialog>
    </>
  );
}
