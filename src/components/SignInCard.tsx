"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Github, LogOut, ShieldCheck } from "lucide-react";
import { sanitizeUsername } from "@/lib/utils";

type LocalUser = {
  login: string;
  name: string;
  avatarUrl: string;
  publicRepos: number;
};

export function SignInCard({ oauthConfigured }: { oauthConfigured: boolean }) {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gitfaces_session");
      if (saved) setUser(JSON.parse(saved) as LocalUser);
    } catch {
      // ignore
    }
  }, []);

  async function handleLocalSignIn(e: React.FormEvent) {
    e.preventDefault();
    const clean = sanitizeUsername(username);
    if (!clean) {
      setError("Enter a valid GitHub username.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not verify that GitHub profile.");
        return;
      }
      const nextUser: LocalUser = {
        login: data.login,
        name: data.name,
        avatarUrl: data.avatarUrl,
        publicRepos: data.publicRepos,
      };
      setUser(nextUser);
      localStorage.setItem("gitfaces_session", JSON.stringify(nextUser));
    } catch {
      setError("Could not reach GitHub right now.");
    } finally {
      setLoading(false);
    }
  }

  function signOut() {
    localStorage.removeItem("gitfaces_session");
    setUser(null);
    setUsername("");
  }

  if (user) {
    return (
      <div className="hairline-card p-9 grid gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-14 h-14 rounded-[6px] border border-[var(--hairline)]"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--git-add)] uppercase">
              <CheckCircle2 className="w-3.5 h-3.5" /> Signed in
            </span>
            <h1 className="text-[22px] font-semibold leading-tight mt-0.5">{user.name}</h1>
            <p className="font-mono text-[12px] text-[var(--ink-mute)]">
              @{user.login} · {user.publicRepos} public repos
            </p>
          </div>
        </div>

        <div className="grid gap-2.5">
          <Link href={`/templates?u=${encodeURIComponent(user.login)}`} className="btn-primary w-full justify-between">
            Open README templates <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href={`/builder?u=${encodeURIComponent(user.login)}`} className="btn-secondary w-full justify-between">
            Open Custom Studio <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href={`/portfolio/builder?u=${encodeURIComponent(user.login)}`} className="btn-secondary w-full justify-between">
            Build your portfolio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center justify-center gap-2 text-[13px] font-mono text-[var(--ink-mute)] hover:text-[var(--ink)] pt-2 border-t border-[var(--hairline)] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="hairline-card p-9 grid gap-6">
      <div className="grid gap-2">
        <span className="micro-label text-[var(--accent)]">Account</span>
        <h1 className="text-[30px] font-medium tracking-[-0.025em] leading-tight">
          Sign in to GitFaces
        </h1>
        <p className="text-[14px] text-[var(--ink-soft)] leading-[1.55]">
          Connect your GitHub handle to personalize templates, save drafts, and manage your portfolio workspace.
        </p>
      </div>

      {oauthConfigured && (
        <a href="/api/auth/signin/github" className="btn-primary w-full justify-center py-3">
          <Github className="w-4 h-4" /> Continue with GitHub OAuth
        </a>
      )}

      <form onSubmit={handleLocalSignIn} className="grid gap-3">
        <label htmlFor="signin-username" className="micro-label text-[var(--ink-mute)]">
          {oauthConfigured ? "Or continue with public username" : "Continue with your GitHub username"}
        </label>
        <div className="flex border border-[var(--ink)] rounded-[4px] overflow-hidden bg-white">
          <span className="inline-flex items-center pl-3.5 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">
            @
          </span>
          <input
            id="signin-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="octocat"
            className="flex-1 min-w-0 py-2.5 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-[var(--ink)] text-white px-5 text-[13px] font-medium cursor-pointer disabled:opacity-60"
          >
            {loading ? "…" : "Sign in"}
          </button>
        </div>
        {error && <p className="text-[12px] text-[var(--git-del)]">{error}</p>}
      </form>

      <div className="border-t border-[var(--hairline)] pt-4 flex items-start gap-2.5 text-[12px] text-[var(--ink-mute)] leading-[1.5]">
        <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--git-add)] mt-0.5" />
        <p>
          Previewing uses public read-only GitHub data. Opening a pull request on your profile repo requires{" "}
          <code className="font-mono">AUTH_GITHUB_ID</code> / <code className="font-mono">AUTH_GITHUB_SECRET</code> in <code className="font-mono">.env</code> and never pushes directly to <code className="font-mono">main</code>.
        </p>
      </div>
    </div>
  );
}
