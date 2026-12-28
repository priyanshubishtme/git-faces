"use client";
import {
  createContext,
  useContext,
  useRef,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { X, ArrowRight, LockKeyhole } from "lucide-react";
import { account } from "./Account";
import { remember, remembered } from "./session";
type Mode = "login" | "register";
type Session = { account: string | null; login?: string };
const Context = createContext<{
  session?: Session;
  ask: (mode?: Mode, after?: () => void) => void;
}>({ ask: () => {} });
export const useAccess = () => useContext(Context);
const gated = (url: string) =>
  ["/builder", "/portfolio/builder", "/tools/readme-agent"].includes(url);
export function Access({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [session, set] = useState<Session>();
  const [mode, change] = useState<Mode>("login");
  const [error, fail] = useState("");
  const [reveal, showPassword] = useState(false);
  const [busy, wait] = useState(false);
  const checks = useRef(0);
  const [accountName, setAccountName] = useState("");
  const [githubLogin, setGithubLogin] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const after = useRef<(() => void) | undefined>(undefined);
  const waiting = useRef<{path:string; mode:Mode; done?:()=>void} | null>(null);
  function ask(m: Mode = "login", done?: () => void) {
    if (!session) {
      // Public previews may load before the private session request returns.
      waiting.current = {path, mode:m, done};
      return;
    }
    if (session.account) {
      done?.();
      return;
    }
    change(m);
    fail("");
    setGithubLogin(remembered());
    showPassword(false);
    after.current = done;
    dialog.current?.showModal();
  }
  useEffect(() => {
    let alive = true;
    async function check() {
      const id = ++checks.current;
      try {
        const info = await account(undefined, true);
        if (alive && id === checks.current) set({ account: info.account, login: info.login });
      } catch {
        if (alive && id === checks.current) set(previous => previous ?? { account: null });
      }
    }
    check();
    window.addEventListener("focus", check);
    window.addEventListener("accesschange", check);
    return () => {
      alive = false;
      window.removeEventListener("focus", check);
      window.removeEventListener("accesschange", check);
    };
  }, []);
  useEffect(() => {
    const request = waiting.current;
    if (!session || !request) return;
    waiting.current = null;
    if (request.path === path) ask(request.mode, request.done);
  }, [path, session]);
  const locked = gated(path) && !session?.account;
  useEffect(() => {
    if (session && !session.account && (gated(path) || path === "/signin"))
      ask(
        new URLSearchParams(location.search).get("mode") === "register"
          ? "register"
          : "login",
      );
  }, [path, session?.account]);
  useEffect(() => {
    function intercept(e: MouseEvent) {
      const a = (e.target as Element)?.closest?.("a");
      if (
        !a ||
        (!session && a.target === "_blank") ||
        session?.account ||
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      const url = new URL(a.href, location.href);
      if (
        url.origin !== location.origin ||
        (!gated(url.pathname) && url.pathname !== "/signin")
      )
        return;
      e.preventDefault();
      const requested = url.searchParams.get("next") || "";
      const next =
        url.pathname === "/signin"
          ? (/^\/(templates|portfolio|portfolio\/builder|builder|tools\/stats)(\?|$)/.test(requested) ? requested : "/signin")
          : url.pathname + url.search + url.hash;
      ask(
        url.searchParams.get("mode") === "register" ? "register" : "login",
        () => { if (path !== next) router.push(next); },
      );
    }
    document.addEventListener("click", intercept, true);
    return () => document.removeEventListener("click", intercept, true);
  }, [session, router, path]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    wait(true);
    fail("");
    try {
      const login = (mode === "register" ? githubLogin : "unused")
        .trim()
        .replace(/^@/, "");
      // A GitHub outage should not block creation of a separate GitFaces account.
      if (mode === "register" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(login))
        throw Error("Enter a GitHub username without spaces or a profile URL.");
      const result = await account({
        action: mode,
        account: accountName.trim(),
        password: f.get("password"),
        login,
        goal: "open-source",
      });
      remember(result.login || "");
      try {
        localStorage.setItem("gf_goal", result.goal || "open-source");
      } catch {}
      ++checks.current;
      set(result);
      dialog.current?.close();
      const follow = after.current;
      after.current = undefined;
      if (follow) follow();
      else if (path === "/signin") {
        const next = new URLSearchParams(location.search).get("next");
        if (
          next &&
          /^\/(templates|portfolio|portfolio\/builder|builder|tools\/stats)(\?|$)/.test(
            next,
          )
        )
          router.replace(next);
      }
    } catch (err) {
      fail(err instanceof Error ? err.message : "Sign-in failed. Try again.");
    } finally {
      wait(false);
    }
  }
  const register = mode === "register";
  return (
    <Context.Provider value={{ session, ask }}>
      {locked || (path === "/signin" && !session?.account) ? (
        <div className="accessLanding wrap">
          <img src="/face.svg" width="52" alt="" />
          <h1>
            {session ? "Save your design in GitFaces" : "Opening GitFaces…"}
          </h1>
          {session && (
            <>
              <p>
                Sign in to customize a template or return to the free gallery.
              </p>
              <button className="btn-primary" onClick={() => ask()}>
                Sign in
              </button>
              <a href="/templates">Browse templates →</a>
            </>
          )}
        </div>
      ) : (
        children
      )}
      <dialog
        ref={dialog}
        className="authSheet"
        aria-label="GitFaces account"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => {
          const pw = dialog.current?.querySelector(
            'input[name=password]',
          ) as HTMLInputElement | null;
          if (pw) pw.value = "";
        }}
      >
        <header>
          <img src="/face.svg" alt="" width="36" />
          <b>GitFaces</b>
          <button
            aria-label="Close account"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
        </header>
        <h2>{register ? "Create a free account" : "Sign in to GitFaces"}</h2>
        <p>
          {register
            ? "Connect a public profile and save drafts across devices."
            : "Continue with your selected design. You can preview any template for free."}
        </p>
        <div className="authTabs">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              disabled={busy}
              aria-pressed={m === mode}
              onClick={() => {
                showPassword(false);
                change(m);
                fail("");
              }}
            >
              {m === "login" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>
        <form key={mode} aria-busy={busy} onSubmit={submit}>
          <label>
            GitFaces username
            <input
              name="account"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value.trim().replace(/^@/, ""))}
              required
              minLength={3}
              maxLength={40}
              pattern="[A-Za-z0-9_\-]+"
              autoComplete="username"
              placeholder="Your account name"
            />
          </label>
          {register && (
            <label>
              Public GitHub username
              <input
                name="login"
                value={githubLogin}
                onChange={(e) => setGithubLogin(e.target.value.trim().replace(/^https?:\/\/github\.com\//i,"").replace(/^@/, "").replace(/\/$/,""))}
                required
                maxLength={39}
                pattern="[A-Za-z0-9\-]+"
                placeholder="e.g. octocat"
              />
            </label>
          )}
          <label>
            Password
            <input
              name="password"
              type={reveal?"text":"password"}
              autoComplete={register ? "new-password" : "current-password"}
              minLength={12}
              maxLength={128}
              placeholder="At least 12 characters"
              required
            />
          </label>
          <label className="revealPassword"><input type="checkbox" checked={reveal} onChange={e=>showPassword(e.target.checked)}/> Show password</label>
          {error && <p role="alert">{error}</p>}
          <button className="btn-primary" disabled={busy}>
            {busy
              ? register ? "Creating your account…" : "Signing in…"
              : register
                ? "Create free account"
                : "Continue"}{" "}
            {busy ? <span className="authSpinner" aria-hidden="true"/> : <ArrowRight size={16} />}
          </button>
        </form>
        <small>
          <LockKeyhole size={14} />
          Use a separate GitFaces password. Never enter your GitHub password.
        </small>
        <small className="authStorageNote">Find saved drafts in My profile. Bookmarks stay in this browser.</small>
      </dialog>
    </Context.Provider>
  );
}
