"use client";
import { useAccess } from "./Access";
import { portable,exportCode,componentEmbed } from "@/lib/portable";
import { useRef, useState } from "react";
import { Download, X, ExternalLink, Send } from "lucide-react";

export function PublishReadme({
  username,
  component,
  markdown,
  label = "Download for GitHub",
}: {
  username: string;
  markdown: string;
  component?: string;
  label?: string;
}) {
  const { session, ask } = useAccess();
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState({
    count: 0,
    external: false,
    local: false,
  });
  const [checking, setChecking] = useState(false);
  function open() {
    if (!session?.account) {
      if(!session)setChecking(true);
      ask("login", reviewExport);
      return;
    }
    reviewExport();
  }
  const [copied,markCopied]=useState(false)
  function reviewExport() {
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
  const [snippet, setSnippet] = useState(false);
  const [daily, auto] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [prUrl, setPrUrl] = useState("");
  const [error, setError] = useState("");
  const tokenRef = useRef<HTMLInputElement>(null);

  async function collectFiles() {
    const { buildReadmeFiles } = await import("@/lib/readme-bundle");
    const refresh = daily
      ? {
          username,
          kit: await fetch(component ? "/api/refresh-kit?mode=component" : "/api/refresh-kit").then(async (res) => {
            if (!res.ok) {
              const body = await res.json().catch(() => null);
              throw Error(body?.error || "Could not prepare refresh workflow.");
            }
            return res.json();
          }),
        }
      : undefined;
    return buildReadmeFiles(
      markdown,
      location.origin,
      async (url) => {
        const res = await fetch(url);
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw Error(body?.error || "Could not download artwork.");
        }
        return res.text();
      },
      refresh,
    );
  }

  async function bundle() {
    setBusy(true);
    setError("");
    try {
      const { zipFiles, componentFiles } = await import("@/lib/readme-bundle");
      const files = await collectFiles();
      const bytes = await zipFiles(component ? componentFiles(component, files, daily) : files);
      const link = document.createElement("a");
      link.download = username + "-" + (component || "readme") + ".zip";
      link.href = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Could not download artwork. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function sendToGithub(e: React.FormEvent) {
    e.preventDefault();
    const token = tokenRef.current?.value.trim() || "";
    if (!token) {
      setError("Paste a GitHub token with write access to open a pull request.");
      return;
    }
    setSending(true);
    setError("");
    setPrUrl("");
    try {
      const files = await collectFiles();
      const res = await fetch("/api/publish/readme", {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username, files }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw Error(data?.error || "Could not send files to GitHub.");
      }
      if (tokenRef.current) tokenRef.current.value = "";
      setPrUrl(data?.prUrl || "");
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Could not send files to GitHub.",
      );
    } finally {
      setSending(false);
    }
  }
  const repoUrl = `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(username)}`;
  return (
    <>
      <button type="button" onClick={open} className="btn-green" aria-label={label} disabled={checking&&!session}>
        <Download size={16} />
        {checking&&!session?"Checking account…":label}
      </button>
      <dialog
        className="publish"
        aria-labelledby="guideTitle"
        ref={dialog}
        onClose={() => {
          if (tokenRef.current) tokenRef.current.value = "";
          setError("");
          setPrUrl("");
        }}
      >
        <div className="publishHead">
          <h2 id="guideTitle">{component ? "Add this card to GitHub" : "Download for GitHub"}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <section className="liveCopy">
          <b>Use a live link</b>
          <p>Paste into <code>{username}/{username}/README.md</code>. GitFaces refreshes the images.</p>
          <button className="btn-primary" type="button" onClick={async()=>{
            const code=exportCode(markdown,location.origin)
            try{await navigator.clipboard.writeText(code);markCopied(true)}catch{window.prompt("Copy Markdown",code)}
          }}>{copied?"Copied ✓":component?"Copy live card":"Copy live README"}</button>
          <a target="_blank" rel="noopener noreferrer" href={"https://github.com/"+encodeURIComponent(username)+"/"+encodeURIComponent(username)}>Open profile repository ↗</a>
        </section>
        <section className="zipOption">
          <b>Keep the files in your repository</b>
          <p>{component ? "This ZIP leaves your root README untouched." : "Review the included README before replacing yours."}</p>
          <label className="daily">
            <input type="checkbox" checked={daily} onChange={e=>auto(e.target.checked)} />
            <span>Daily updates with GitHub Actions <small>{daily ? "YAML included" : "Off"}</small></span>
          </label>
          <details className="zipSteps">
            <summary>Files and setup</summary>
            <p>{review.count} SVG {review.count === 1 ? "file" : "files"} in <code>{component ? "gitfaces-components/"+component+"/" : "gitfaces/"}</code>.</p>
            <p>Extract at the repository root. {component ? "Paste the embed below into README.md." : "Keep the project markers in README.md for updates."}</p>
            {daily && <p>Commit <code>.github/workflows/gitfaces{component?"-"+component:""}.yml</code> too. Run the workflow once from Actions and allow contents write access.</p>}
            {review.external && <p>External badges still load from their providers.</p>}
            <a href="/learn/readme-tutorial" target="_blank" rel="noreferrer">README guide ↗</a>
          </details>
          {component && <button type="button" className="btn-secondary" onClick={async()=>{
            const snippet=componentEmbed(component)
            try{await navigator.clipboard.writeText(snippet);setSnippet(true);setTimeout(()=>setSnippet(false),1800)}catch{window.prompt("Repository embed",snippet)}
          }}>{snippet?"Copied":"Copy embed for ZIP"}</button>}
          {review.local && <p role="alert">Replace localhost links before publishing.</p>}
        </section>
        {error && <p role="alert">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" disabled={busy} onClick={bundle}>
            <Download size={16} />
            {busy ? "Preparing files…" : "Download ZIP for GitHub"}
          </button>
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            Open repository <ExternalLink size={14} />
          </a>
          {daily && (
            <a
              href={`${repoUrl}/actions`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Open Actions tab <ExternalLink size={14} />
            </a>
          )}
        </div>
        {!component && <details className="publishDirect">
          <summary>Send files directly to GitHub as a pull request (optional)</summary>
          <form onSubmit={sendToGithub} autoComplete="off">
            <p>
              Opens a PR on <b>{username}/{username}</b> with <code>README.md</code>,{" "}
              <code>gitfaces/</code>
              {daily ? (
                <>
                  , and <code>.github/workflows/gitfaces.yml</code>
                </>
              ) : null}
              . Nothing changes on your default branch until you merge, so you can keep
              existing README lines (like a snake) in the review.
            </p>
            <label>
              GitHub personal access token
              <input
                ref={tokenRef}
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder="ghp_… or github_pat_…"
              />
            </label>
            <small>
              Token is sent only for this request and never saved. Needs Contents, Pull
              requests{daily ? ", and Workflows" : ""} write permission for{" "}
              <code>{username}/{username}</code>.
            </small>
            <button
              type="submit"
              className="btn-secondary"
              disabled={sending || busy}
            >
              <Send size={15} />
              {sending ? "Opening pull request…" : "Open pull request on GitHub"}
            </button>
          </form>
          {prUrl && (
            <p className="publishPrOk" role="status">
              Pull request opened:{" "}
              <a href={prUrl} target="_blank" rel="noreferrer">
                Review and merge on GitHub ↗
              </a>
            </p>
          )}
        </details>}
      </dialog>
    </>
  );
}
