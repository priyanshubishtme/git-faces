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
  const [branches,options]=useState<string[]>([])
  async function listBranches(){
    const path=repo.trim().replace(/^https:\/\/github.com\//i,"").replace(/\/blob\/.*$/i,"").replace(/\/$/,"").replace(/\.git$/,"").replace(/^@/,"")
    const [owner,name=owner,...rest]=path.split("/")
    if(rest.length||!/^[-a-z0-9]{1,39}$/i.test(owner)||!/^[-a-z0-9_.]{1,100}$/i.test(name)||/^\.+$/.test(name)){setError("Enter a username or owner/repository.");return}
    setBusy(true);setError("")
    try{
      const response=await fetch("https://api.github.com/repos/"+owner+"/"+name+"/branches?per_page=100",{credentials:"omit",referrerPolicy:"no-referrer"})
      if (response.status === 403 || response.status === 429) {
        setError("GitHub limit reached, try later. You can still enter a branch name.");
        return;
      }
      if(!response.ok)throw Error()
      const values=await response.json()
      options(values.map((v:{name:string})=>v.name))
      if(!values.length)setError("This repository has no branches.")
    }catch{setError("Could not list public branches. You can still enter a branch name.")}
    finally{setBusy(false)}
  }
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
              "/api/import?repo=" + encodeURIComponent(repo.trim().replace(/\/blob\/.+\/readme(?:\.md)?(?:[?#].*)?$/i,"").replace(/\.git$/,""))+"&ref="+encodeURIComponent(branch.trim()||repo.trim().match(/\/blob\/(.+)\/readme(?:\.md)?(?:[?#].*)?$/i)?.[1]||""),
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
            onChange={(e) => {setRepo(e.target.value);options([]);ref("")}}
          />
        </label>
        <details className="branchOptions">
        <summary>{branch ? "Branch · " + branch : "Use a different branch or tag"}</summary>
        <button type="button" className="btn-secondary" disabled={busy||!repo.trim()} onClick={listBranches}>Fetch branches</button>
        {branches.length>0&&<label>Public branches<select value={branches.includes(branch)?branch:""} onChange={e=>ref(e.target.value)}><option value="">Default branch</option>{branches.map(b=><option key={b}>{b}</option>)}</select></label>}
        <label>Branch or tag (optional)<input placeholder="Default branch" value={branch} onChange={e=>ref(e.target.value)}/></label>
        </details>
        <button className="btn-primary" disabled={busy}>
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
