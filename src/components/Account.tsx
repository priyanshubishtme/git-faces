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
export async function account(data?: unknown): Promise<Session> {
  const r = await fetch(
    "/api/account",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const result = await r.json();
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
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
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
    setSavedNotice("");
    try {
      const p=await load(name)
      await account({action:"profile",login:p.login,goal})
      remember(p.login)
      edit(p.login)
      setHeatmapFailed(false)
      set(p)
      localStorage.setItem("gf_goal",goal)
      setSavedNotice("Changes saved.")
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
      <div>
        <div className="eyebrow">My profile</div>
        <h1>{profile ? profile.name : "My profile"}</h1>
        {profile && (
          <div className="bioCard">
            <img src={profile.avatarUrl} alt="" />
            <div>
              <b>@{profile.login}</b>
              <p>{profile.bio}</p>
            </div>
          </div>
        )}
        <div className="accessCard">
          {loadingAccount ? (
            <p role="status">Loading your account…</p>
          ) : session.account ? (
            <p>
              Signed in as <b>{session.account}</b>. Choose the public profile for new designs.
            </p>
          ) : (
            <p>Sign in to manage your public GitHub profile and saved drafts.</p>
          )}
          <form onSubmit={submit}>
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
            {error && <p role="alert">{error}</p>}
            {savedNotice && <p role="status">{savedNotice}</p>}
            <button className="btn-primary" disabled={busy || loadingAccount}>
              {busy?"Saving…":"Save changes"}
            </button>
          </form>
          {(profile || session.account) && (
            <button type="button" className="btn-secondary w-full" onClick={leave}>
              Sign out
            </button>
          )}
          <p className="storageNotice">
            Storage note: accounts and drafts are saved in a local SQLite file (
            <code>workspace.sqlite</code>). On Render&rsquo;s free plan, that file resets on
            restart or sleep. Use <b>Download for GitHub</b> to keep your README in your repo.
          </p>
        </div>
      </div>
      <div>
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
          <section className="accessCard">
            <h2>Account drafts</h2>
            {!session.drafts?.length && (
              <p>Choose Save draft in either editor to keep a copy here.</p>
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
        <WorkspaceShelf />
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
    account()
      .then((data) => {
        if (!alive || !data.account) return;
        show(true);
        if (new URLSearchParams(location.search).get("resume") === "1") {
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
  if (!active) return notice ? <small>{notice}</small> : null;
  return (
    <button
      type="button"
      className="saveRemote"
      title="Save this draft to your GitFaces account. Replaces the previous draft for this username."
      onClick={async () => {
        try {
          await account({ action: "save", kind, login, content });
          set("Saved");
        } catch (err) {
          set(err instanceof Error && err.message ? err.message : "Save failed");
        }
        setTimeout(() => set(""), 2600);
      }}
    >
      {notice || "Save draft"}
    </button>
  );
}
