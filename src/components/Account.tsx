"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import type { ProfileData } from "@/lib/types";
import { WorkspaceShelf } from "./WorkspaceShelf";
import { remember, remembered } from "./session";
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
  const [mode, switchMode] = useState("private");
  const [session, update] = useState<Session>({ account: null });
  const [name, edit] = useState("");
  const [goal, select] = useState("open-source");
  const [profile, set] = useState<ProfileData>();
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [next, path] = useState("/templates");
  async function load(login: string) {
    const res = await fetch("/api/github/" + encodeURIComponent(login));
    const p = await res.json();
    if (!res.ok) throw Error(p.error || "Profile unavailable");
    return p as ProfileData;
  }
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("next");
    if (
      to &&
      /^\/(templates|portfolio|portfolio\/builder|builder|tools\/stats)(\?|$)/.test(
        to,
      )
    )
      path(to);
    let current = true;
    account()
      .then(async (s) => {
        if (!current) return;
        update(s);
        const user = remembered() || s.login;
        select(s.goal || localStorage.getItem("gf_goal") || "open-source");
        if (user) {
          edit(user);
          const p = await load(user);
          if (current) {
            set(p);
            remember(p.login);
          }
        }
      })
      .catch((e) => fail(e.message));
    return () => {
      current = false;
    };
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    wait(true);
    fail("");
    try {
      let p = mode === "login" ? undefined : await load(name);
      if (mode !== "private" || session.account) {
        const info = await account({
          action: session.account ? "profile" : mode,
          login: p?.login || "unused",
          goal,
          account: fields.get("account"),
          password: fields.get("password"),
        });
        const s = await account();
        update(s);
        if (!p) p = await load(info.login!);
        select(s.goal || goal);
        localStorage.setItem("gf_goal", s.goal || goal);
      } else localStorage.setItem("gf_goal", goal);
      if (!p) throw Error("Choose a GitHub profile.");
      remember(p.login);
      edit(p.login);
      set(p);
      switchMode("private");
      if (new URLSearchParams(location.search).has("next")) {
        const url = new URL(next, location.origin);
        url.searchParams.set("u", p.login);
        location.assign(url.pathname + url.search);
      }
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
      switchMode("private");
      fail("");
    } catch {
      fail("Sign-out failed. Please try again.");
    }
  }
  return (
    <div className="wrap accountPage">
      <div>
        <div className="eyebrow">My profile</div>
        <h1>{profile ? profile.name : "Start your workspace"}</h1>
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
          {session.account ? (
            <p>
              Signed in as <b>{session.account}</b>
            </p>
          ) : (
            <div className="accessTabs">
              {[
                ["private", "Private"],
                ["login", "Sign in"],
                ["register", "Sign up"],
              ].map(([id, title]) => (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => {
                    switchMode(id);
                    fail("");
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
          )}
          <p>
            {mode === "private" && !session.account
              ? "No account needed. Your username, goal and saved layouts stay in this browser. GitFaces fetches public GitHub data."
              : "Save draft stores your edits, including imported Markdown and contact fields, on this server. Use a separate password for GitFaces. This does not verify ownership of a GitHub handle."}
          </p>
          <form onSubmit={submit} key={mode}>
            {mode !== "private" && (
              <>
                <label>
                  GitFaces account
                  <input
                    name="account"
                    required
                    autoComplete="username"
                    minLength={3}
                    maxLength={40}
                  />
                </label>
                <label>
                  Password · 12 characters minimum
                  <input
                    type="password"
                    required
                    name="password"
                    minLength={12}
                    maxLength={128}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                  />
                </label>
              </>
            )}
            {mode !== "login" && (
              <>
                <label>
                  Public GitHub username
                  <input
                    required
                    value={name}
                    maxLength={39}
                    pattern="[a-zA-Z0-9\\-]+"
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
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="btn-primary" disabled={busy}>
              {busy
                ? "Loading…"
                : mode === "register"
                  ? "Create free account"
                  : mode === "login"
                    ? "Sign in"
                    : profile
                      ? "Save changes"
                      : "Continue privately"}
            </button>
          </form>
          {(profile || session.account) && (
            <button onClick={leave}>
              {session.account ? "Sign out" : "Forget profile"}
            </button>
          )}
        </div>
      </div>
      <div>
        {profile && (
          <section className="accessCard">
            <h2>GitHub activity</h2>
            <div className="accountStats">
              {[
                [profile.publicRepos, "Repositories"],
                [profile.totalStars, "Stars"],
                [profile.contributions.total, "Contributions"],
              ].map(([n, l]) => (
                <div key={l}>
                  <strong>{n}</strong>
                  {l}
                </div>
              ))}
            </div>
            <img
              alt="Contribution heatmap"
              src={
                "/api/widget/heatmap/" + profile.login + ".svg?theme=tokyonight"
              }
            />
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
            (d) => d.kind === kind && d.login === login,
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
        } catch {
          set("Save failed");
        }
        setTimeout(() => set(""), 2200);
      }}
    >
      {notice || "Save draft"}
    </button>
  );
}
