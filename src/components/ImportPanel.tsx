"use client";
import { useState } from "react";
export function ImportPanel({
  user,
  value,
  change,
  enable,
}: {
  user: string;
  value: string;
  change: (text: string) => void;
  enable: () => void;
}) {
  const [repo, setRepo] = useState(user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  function update(text: string) {
    setDone(false);
    change(text);
  }
  return (
    <section className="designer">
      <h3>Import a README</h3>
      <p>
        Use your handle for a profile or owner/repository for a project. Check
        that you can reuse the content and keep any required credit.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const res = await fetch(
              "/api/import?repo=" + encodeURIComponent(repo),
            );
            const data = await res.json();
            if (!res.ok) {
              setError(data.error);
              return;
            }
            update(data.text);
          } catch {
            setError("Import failed. Try a local file.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          GitHub username or repository
          <input
            value={repo}
            required
            placeholder="octocat/Hello-World"
            onChange={(e) => setRepo(e.target.value)}
          />
        </label>
        <button className="btn-secondary" disabled={busy}>
          {busy ? "Loading…" : "Fetch README"}
        </button>
      </form>
      <label>
        Or open a file
        <input
          type="file"
          accept=".md,.markdown,.txt"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.size > 100000) {
              setError("Choose a file under 100 KB.");
              return;
            }
            try {
              update(await file.text());
              setError("");
            } catch {
              setError("Could not open this file.");
            }
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <label>
        Markdown
        <textarea
          disabled={busy}
          rows={9}
          maxLength={100000}
          placeholder="Paste Markdown or load a file above"
          value={value}
          onChange={(e) => update(e.target.value)}
        />
      </label>
      <p>
        Imported Markdown stays editable as one block. Check external links and
        move any relative images into your repository. Preview displays the
        source without loading external content.
      </p>
      <button
        disabled={busy || !value.trim()}
        className="btn-primary"
        onClick={() => {
          enable();
          setDone(true);
        }}
      >
        {done ? "Added to layout ✓" : "Include Markdown block"}
      </button>
    </section>
  );
}
