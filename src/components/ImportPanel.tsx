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
  const [branch,ref]=useState("")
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
        Paste a GitHub link, choose a Markdown file or type below.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const res = await fetch(
              "/api/import?repo=" + encodeURIComponent(repo.trim().replace(/\/blob\/[^/]+\/readme(?:\.md)?(?:[?#].*)?$/i,"").replace(/\.git$/,""))+"&ref="+encodeURIComponent(branch.trim()),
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
          Username or GitHub link
          <input
            value={repo}
            required
            placeholder="octocat/Hello-World"
            onChange={(e) => setRepo(e.target.value)}
          />
        </label>
        <label>Branch or tag (optional)<input placeholder="Default branch" value={branch} onChange={e=>ref(e.target.value)}/></label>
        <button className="btn-secondary" disabled={busy}>
          {busy ? "Loading…" : "Load README"}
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
          rows={6}
          maxLength={100000}
          placeholder="Paste Markdown or load a file above"
          value={value}
          onChange={(e) => update(e.target.value)}
        />
      </label>
      <p>
        Review links and image paths. External images may be hidden in the preview.
      </p>
      <button
        disabled={busy || !value.trim()}
        className="btn-primary"
        onClick={() => {
          enable();
          setDone(true);
        }}
      >
        {done ? "Added to layout ✓" : "Add to README"}
      </button>
    </section>
  );
}
