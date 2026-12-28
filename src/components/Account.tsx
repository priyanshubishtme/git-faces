"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import type { ProfileData } from "@/lib/types";
import { WorkspaceShelf } from "./WorkspaceShelf";
import { remember } from "./session";
type Draft = {
  kind: string;
  login: string;
  modified: number;
  content: Record<string, unknown>;
};
type Session = {
  account: string | null;
  login?: string;
  goal?: string;
  drafts?: Draft[];
};
export async function account(data?: unknown, identityOnly = false): Promise<Session> {
  const r = await fetch(
    identityOnly && !data ? "/api/account?view=identity" : "/api/account",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const result = await r.json().catch(() => null);
  if (!result) throw Error("Account service unavailable. Please retry.");
  if (!r.ok) throw Error(result.error || "Try again later.");
  return result;
}
export function Account() {
  const [session, update] = useState<Session>({ account: null });
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [heatmapFailed, setHeatmapFailed] = useState(false);
  const [name, edit] = useState("");
  const [goal, select] = useState("open-source");
  const [profile, set] = useState<ProfileData>();
  const [saved,confirmSave]=useState(false)
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");

  async function load(login: string) {
    const res = await fetch("/api/github/" + encodeURIComponent(login));
    const p = await res.json().catch(() => null);
    if (!res.ok) throw Error(p?.error || "Profile unavailable");
    return p as ProfileData;
  }
  useEffect(() => {
    let current = true;
    account()
      .then(async (s) => {
        if (!current) return;
        update(s);
        const user = s.login;
        select(s.goal || localStorage.getItem("gf_goal") || "open-source");
        if (user) {
          edit(user);
          setLoadingAccount(false);
          try {
            const p = await load(user);
            if (current) {
              setHeatmapFailed(false);
              set(p);
              remember(p.login);
            }
          } catch (e) {
            if (current)
              fail(e instanceof Error ? e.message : "Profile unavailable");
          }
        }
      })
      .catch((e) => {
        if (current) fail(e.message);
      })
      .finally(() => {
        if (current) setLoadingAccount(false);
      });
    return () => {
      current = false;
    };
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    fail("");

    try {
      const p=await load(name)
      await account({action:"profile",login:p.login,goal})
      remember(p.login)
      edit(p.login)
      setHeatmapFailed(false)
      set(p)
      confirmSave(true)
      localStorage.setItem("gf_goal",goal)

      window.dispatchEvent(new Event("accesschange"))
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to load profile.");
    } finally {
      wait(false);
    }
  }
  async function leave() {
    try {
      if (session.account) await account({ action: "logout" });
      remember("");
      localStorage.removeItem("gf_goal");
      edit("");
      set(undefined);
      update({ account: null });
      window.dispatchEvent(new Event("accesschange"));
      location.assign("/");
      fail("");
    } catch {
      fail("Sign-out failed. Please try again.");
    }
  }
  return (
    <div className="wrap accountPage">
      <header className="identityBar">
        {profile&&<img src={profile.avatarUrl} alt="" width="72" height="72"/>}
        <div>
          <div className="eyebrow">My profile</div>
          <h1>{profile?.name||session.login||"My profile"}</h1>
          {session.account&&<p>@{profile?.login||session.login} · Signed in as <b>{session.account}</b></p>}
        </div>
        {session.account&&<button className="btn-secondary" onClick={leave}>Sign out</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="profilePreferences">
        <section className="accessCard">
          <div><h2>Profile settings</h2><p>Choose the GitHub profile and goal for new designs.</p></div>
          <form onSubmit={submit} onChange={()=>confirmSave(false)}>
                <label>
                  Public GitHub username
                  <input
                    required
                    value={name}
                    maxLength={39}
                    pattern="[a-zA-Z0-9\-]+"
                    onChange={(e) => edit(e.target.value.replace(/^@/, ""))}
                    placeholder="GitHub username"
                  />
                </label>
                <label>
                  Portfolio goal
                  <select value={goal} onChange={(e) => select(e.target.value)}>
                    <option value="open-source">Show open source</option>
                    <option value="get-hired">Get hired</option>
                    <option value="win-clients">Win clients</option>
                  </select>
                </label>

            <button className="btn-primary" disabled={busy || loadingAccount}>
              {busy?"Saving…":"Save changes"}
            </button>
          </form>
          {saved&&<p role="status">Settings saved</p>}
        </section>
        <WorkspaceShelf />
      </div>
      <div className="profileWork">
        {profile && (
          <section className="accessCard">
            <h2>GitHub activity</h2>
            <div className="accountStats">
              {[
                [profile.publicRepos.toLocaleString(), "Repositories"],
                [profile.totalStars.toLocaleString(), "Stars"],
                [profile.contributions.total.toLocaleString(), "Contributions"],
              ].map(([n, l]) => (
                <div key={l}>
                  <strong>{n}</strong>
                  {l}
                </div>
              ))}
            </div>
            {heatmapFailed ? (
              <p className="text-sm text-[var(--ink-mute)]">
                Heatmap preview is temporarily unavailable.
              </p>
            ) : (
              <img
                alt="Contribution heatmap"
                className="w-full h-auto rounded-lg"
                onError={() => setHeatmapFailed(true)}
                src={
                  "/api/widget/heatmap/" +
                  encodeURIComponent(profile.login) +
                  ".svg?theme=tokyonight"
                }
              />
            )}
            <div className="accessLinks">
              {[
                ["README designs", "/templates"],
                ["Custom Studio", "/builder"],
                ["Portfolio", "/portfolio/builder"],
                ["Stats cards", "/tools/stats"],
              ].map(([title, url]) => (
                <Link
                  className="btn-secondary"
                  target={url === "/builder" ? "_blank" : undefined}
                  key={url}
                  href={url + "?u=" + profile.login}
                >
                  {title} ↗
                </Link>
              ))}
            </div>
          </section>
        )}
        {session.account && (
          <section className="accessCard savedWork">
            <h2>Saved drafts</h2>
            {!session.drafts?.length && (
              <p>Choose Save draft in either studio to reopen your work on any device with this account.</p>
            )}
            {session.drafts?.map((d) => (
              <Link
                key={d.kind + d.login}
                href={
                  (d.kind === "studio" ? "/builder" : "/portfolio/builder") +
                  "?resume=1&u=" +
                  encodeURIComponent(d.login)
                }
                target={d.kind === "studio" ? "_blank" : undefined}
              >
                {d.kind === "studio" ? "README" : "Portfolio"} · @{d.login} ·{" "}
                {new Date(d.modified).toLocaleDateString()} ↗
              </Link>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
export function DraftButton({
  kind,
  login,
  content,
  restore,
}: {
  kind: string;
  login: string;
  content: unknown;
  restore: (value: Record<string, unknown>) => void;
}) {
  const [active, show] = useState(false);
  const [notice, set] = useState("");
  const initial = useRef(restore);
  useEffect(() => {
    let alive = true;
    const resume = new URLSearchParams(location.search).get("resume") === "1";
    account(undefined, !resume)
      .then((data) => {
        if (!alive || !data.account) return;
        show(true);
        if (resume) {
          const draft = data.drafts?.find(
            (d) =>
              d.kind === kind &&
              d.login.toLowerCase() === login.toLowerCase(),
          );
          if (draft) {
            initial.current(draft.content);
            set("Restored");
          } else set("Draft unavailable");
        }
      })
      .catch(() => {
        if (location.search.includes("resume=1")) set("Sign in to restore");
      });
    return () => {
      alive = false;
    };
  }, [kind, login]);
  const [saving, setSaving] = useState(false);
  const save = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!active) return;
    function shortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s" || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (!event.repeat) save.current?.click();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [active]);
  if (!active) return notice ? <small>{notice}</small> : null;
  return (
    <button
      type="button"
      className="saveRemote" disabled={saving} ref={save} aria-keyshortcuts="Control+s Meta+s"
      title="Ctrl/⌘ + S · Save to My profile → Drafts. Replaces the previous draft for this username."
      onClick={async () => {
        try {
          setSaving(true);
          await account({ action: "save", kind, login, content });
          set("Saved");
        } catch (err) {
          set(err instanceof Error && err.message ? err.message : "Save failed");
        }
        setSaving(false);
        setTimeout(() => set(""), 2600);
      }}
    >
      {saving ? "Saving…" : notice || "Save draft"}
    </button>
  );
}
