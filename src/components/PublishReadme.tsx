"use client";
import { portable } from "@/lib/portable";
import { useRef, useState } from "react";
import { Github, Download, X } from "lucide-react";

export function PublishReadme({
  username,
  markdown,
  sample,
  label="Publish on GitHub",
}: {
  username: string;
  markdown: string;
  sample: boolean;label?:string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState({
    count: 0,
    external: false,
    local: false,
  });
  function open() {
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function bundle() {
    setBusy(true);
    setError(false);
    try {
      const { readmeBundle } = await import("@/lib/readme-bundle");
      const bytes = await readmeBundle(
        markdown,
        location.origin,
        async (url) => {
          const res = await fetch(url);
          if (!res.ok) throw Error();
          return res.text();
        },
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
            Publish your README
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        {sample && (
          <p role="status">
            This preview uses sample data. Load your username before publishing
            your own profile.
          </p>
        )}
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
        <pre className="my-3 rounded-xl bg-zinc-900 text-white p-4 text-xs overflow-auto">{`${username}/${username}\n${review.count ? "├── README.md\n└── gitfaces/\n    └── card-1.svg …" : "└── README.md"}`}</pre>
        <ol className="list-decimal pl-5 grid gap-4 my-5">
          <li>
            Download and unzip your README and its SVG artwork. The images are a
            snapshot that works without a GitFaces server.
          </li>
          <li>
            Open your public{" "}
            <b>
              {username}/{username}
            </b>{" "}
            repository or{" "}
            <a
              href={"https://github.com/new?name=" + username}
              target="_blank"
              rel="noreferrer"
            >
              create it on GitHub
            </a>
            .
          </li>
          <li>
            Choose <b>Add file → Upload files</b>. Drop the extracted contents
            into the repository root, keeping the gitfaces folder intact.
          </li>
          <li>
            Review any changes to README.md and choose a new branch to open a
            pull request.
          </li>
        </ol>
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
