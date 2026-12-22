"use client";
import { useAccess } from "./Access";
import { portable } from "@/lib/portable";
import { useRef, useState } from "react";
import { Download, X, AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";

export function PublishReadme({
  username,
  markdown,
  label = "Download for GitHub",
}: {
  username: string;
  markdown: string;
  label?: string;
}) {
  const { session, ask } = useAccess();
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState({
    count: 0,
    external: false,
    local: false,
  });
  function open() {
    if (!session?.account) {
      ask("login", reviewExport);
      return;
    }
    reviewExport();
  }
  function reviewExport() {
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
  const [daily, auto] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function bundle() {
    setBusy(true);
    setError("");
    try {
      const { readmeBundle } = await import("@/lib/readme-bundle");
      const refresh = daily
        ? {
            username,
            kit: await fetch("/api/refresh-kit").then(async (res) => {
              if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw Error(body?.error || "Could not prepare refresh workflow.");
              }
              return res.json();
            }),
          }
        : undefined;
      const bytes = await readmeBundle(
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
      const link = document.createElement("a");
      link.download = username + "-readme.zip";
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
  const repoUrl = `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(username)}`;
  return (
    <>
      <button type="button" onClick={open} className="btn-green">
        <Download size={16} />
        {label}
      </button>
      <dialog className="publish" aria-labelledby="guideTitle" ref={dialog}>
        <div className="publishHead">
          <h2 id="guideTitle">Download for GitHub</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <p className="publishLead">
          The ZIP saves all {review.count} SVG {review.count === 1 ? "image" : "images"} inside{" "}
          <code>gitfaces/</code> so your README lives directly in your repo — no GitFaces server needed.
        </p>
        <label className="daily">
          <input
            type="checkbox"
            checked={daily}
            onChange={(e) => auto(e.target.checked)}
          />
          <span>
            <strong>Update daily with GitHub Actions</strong>
            <br />
            Free for public repos. Refreshes your artwork and generated stats right inside{" "}
            <code>{username}/{username}</code> with no extra hosting or personal token.
          </span>
        </label>
        <div className="publishReview">
          <strong>Included in your ZIP</strong>
          <div>
            README.md · {review.count} local SVG {review.count === 1 ? "file" : "files"}
            {daily ? " · GitHub Actions workflow" : ""}
          </div>
          {review.external && (
            <div className="publishWarn">
              <AlertTriangle size={14} />
              <span>
                Some badges or links use external services. Check their links before publishing.
              </span>
            </div>
          )}
          {review.local && (
            <p role="alert">
              A localhost link remains in your text. Replace it before publishing.
            </p>
          )}
        </div>
        <pre className="publishTree">
          {[
            `${username}/${username}/`,
            "├── README.md",
            "├── gitfaces/",
            daily ? "└── .github/workflows/gitfaces.yml   (hidden folder)" : "",
          ]
            .filter(Boolean)
            .join("\n")}
        </pre>
        <div className="publishKeepNote">
          <AlertTriangle size={15} />
          <p>
            <strong>Already have a profile README?</strong> Replacing{" "}
            <code>README.md</code> removes existing sections (such as a custom snake animation).
            Copy any lines you want to keep before overwriting it.
          </p>
        </div>
        <ol className="publishSteps">
          <li>
            Extract the ZIP. Review <code>README.md</code> before replacing your current one.
          </li>
          <li>
            Add <code>README.md</code>, <code>gitfaces/</code>
            {daily ? (
              <>
                , and the hidden <code>.github</code> folder to the root of{" "}
                <b>
                  {username}/{username}
                </b>{" "}
                on the default branch.
              </>
            ) : (
              <>
                {" "}
                to the root of{" "}
                <b>
                  {username}/{username}
                </b>{" "}
                on the default branch.
              </>
            )}
          </li>
          {daily ? (
            <>
              <li>
                <CheckCircle2 size={14} className="inline -mt-0.5 mr-1 text-[#2f7d42]" />
                <strong>Confirm <code>.github/workflows/gitfaces.yml</code> exists</strong> in your
                repository on GitHub (hidden dot-folders are easy to miss when uploading).
              </li>
              <li>
                In <b>Settings → Actions → General</b>, allow Actions to read and write repository
                contents. Then open the{" "}
                <a href={`${repoUrl}/actions`} target="_blank" rel="noreferrer">
                  Actions tab ↗
                </a>{" "}
                and run <b>Refresh GitFaces</b> once to verify. After that, it updates daily at
                04:17 UTC.
              </li>
            </>
          ) : (
            <li>
              This export is a static snapshot. Download again whenever you want updated stats.
            </li>
          )}
        </ol>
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
        <p className="publishFoot">
          Tip: Using &ldquo;Copy&rdquo; instead of the ZIP depends on this server being online
          (or requires keeping the ZIP&rsquo;s <code>gitfaces/</code> folder beside your README).
        </p>
      </dialog>
    </>
  );
}
