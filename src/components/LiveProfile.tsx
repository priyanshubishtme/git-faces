"use client";
import {useProfileName} from "./useProfileName"
import { remember } from "./session";
import { useState, useEffect, type ReactNode } from "react";
import type { ProfileData } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

export function syncProfile(login: string) {
  remember(login);
  const url = new URL(location.href);
  url.searchParams.set("u", login);
  history.replaceState(null, "", url);
  window.dispatchEvent(new Event("gitfaces-profile"));
}
const pending = new Map<string, Promise<ProfileData>>();
function load(login: string) {
  if (!pending.has(login))
    pending.set(
      login,
      fetch("/api/github/" + encodeURIComponent(login))
        .then(async (r) => {
          const data = await r.json();
          if (!r.ok) throw Error(data.error || "GitHub is unavailable.");
          return data as ProfileData;
        })
        .finally(() => pending.delete(login)),
    );
  return pending.get(login)!;
}
export function LiveProfile({
  username,
  children,
  mini = false,
}: {
  username?: string;
  children: (profile: ProfileData) => ReactNode;
  mini?: boolean;
}) {
  const [result, set] = useState<ProfileData>();
  const [error, fail] = useState("");
  const [attempt, retry] = useState(0);
  const stored=useProfileName()
  const [requested, request] = useState("");
  const [returnTo,route]=useState("/templates")
  useEffect(()=>route(location.pathname+location.search),[])
  const [resolved, setResolved] = useState(false);
  useEffect(() => {
    if (username || mini) {
      setResolved(true);
      return;
    }
    if (stored) {
      request(stored);
      setResolved(true);
      return;
    }
    const timer = setTimeout(() => setResolved(true), 600);
    return () => clearTimeout(timer);
  }, [username, mini, stored]);
  const login = sanitizeUsername(requested || username || "");
  const [name, input] = useState("");

  useEffect(() => {
    let active = true;
    fail("");
    if (!login) return;
    load(login)
      .then((data) => {
        if (active) {
          set(data);
          if (requested) syncProfile(data.login);
          else if (
            !mini &&
            !location.pathname.startsWith("/portfolio/template/")
          )
            remember(data.login);
        }
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [login, attempt, requested]);
  if (!mini && !login && !resolved) {
    return (
      <div className="wrap py-24" role="status">
        Loading your workspace…
      </div>
    );
  }
  if (!mini && (!login || error))
    return (
      <div className="profileStart wrap">
        <div className="eyebrow">GitHub profile</div>
        <h1>Whose work should we show?</h1>
        <p>
          Enter a public GitHub username to load projects and activity.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            request(sanitizeUsername(name));
            retry((n) => n + 1);
          }}
        >
          @
          <input
            autoComplete="off"
            aria-label="GitHub username"
            required
            maxLength={39}
            placeholder="GitHub username"
            value={name}
            onChange={(e) => input(e.target.value.replace(/^@/, ""))}
            pattern="[a-zA-Z0-9\-]+"
          />
          <button className="btn-primary">Load profile</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {!stored&&<a
          href={
            "/signin?next=" +
            encodeURIComponent(
              returnTo,
            )
          }
        >
          Sign in or create a free account to sync drafts ↗
        </a>}
        <a href="/inspiration">Browse inspiration ↗</a>
      </div>
    );
  if (result && result.login.toLowerCase() === login.toLowerCase())
    return children(result);
  return (
    <div className={mini ? "p-5 text-sm" : "wrap py-24"} role="status">
      {error || "Loading @" + login + " from GitHub…"}
      {error && !mini && (
        <div className="my-4 flex gap-3">
          <button className="btn-secondary" onClick={() => retry((n) => n + 1)}>
            Retry
          </button>
          <a className="btn-primary" href="/">
            Choose another profile
          </a>
        </div>
      )}
    </div>
  );
}
