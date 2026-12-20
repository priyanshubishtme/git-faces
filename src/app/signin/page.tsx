import Link from "next/link";
import { Github, ShieldCheck } from "lucide-react";

export default function SignInPage() {
  const oauthConfigured = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

  return (
    <div className="mx-auto max-w-[460px] px-5 pt-28 pb-20">
      <div className="hairline-card p-8 grid gap-6">
        <div className="grid gap-2">
          <span className="micro-label text-[var(--accent)]">Account</span>
          <h1 className="text-[28px] font-medium tracking-[-0.02em]">
            Sign in with GitHub
          </h1>
          <p className="text-[14px] text-[var(--ink-soft)]">
            Sign in to save templates, create portfolio drafts, and open README pull requests. Previewing never requires an account.
          </p>
        </div>

        {oauthConfigured ? (
          <a
            href="/api/auth/signin/github"
            className="btn-primary w-full justify-center"
          >
            <Github className="w-4 h-4" /> Continue with GitHub
          </a>
        ) : (
          <div className="p-4 border border-[var(--hairline)] bg-black/5 rounded-[3px] grid gap-2 text-[13px]">
            <p className="font-medium text-[var(--ink)]">
              GitHub OAuth is not configured in this local environment yet.
            </p>
            <p className="text-[var(--ink-soft)]">
              Add <code className="font-mono text-[12px]">AUTH_GITHUB_ID</code>,{" "}
              <code className="font-mono text-[12px]">AUTH_GITHUB_SECRET</code>, and{" "}
              <code className="font-mono text-[12px]">AUTH_SECRET</code> to your <code className="font-mono text-[12px]">.env</code> file to enable one-click PR publishing.
            </p>
          </div>
        )}

        <div className="border-t border-[var(--hairline)] pt-4 flex items-start gap-2.5 text-[12px] text-[var(--ink-mute)]">
          <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--git-add)] mt-0.5" />
          <p>
            Uses <code className="font-mono">read:user</code> for sign-in and requests{" "}
            <code className="font-mono">public_repo</code> only when you open a README pull request. Nothing changes on <code className="font-mono">main</code> until you approve it.
          </p>
        </div>

        <Link href="/templates" className="text-center text-[13px] font-mono text-[var(--ink-soft)] hover:text-[var(--ink)]">
          ← Back to README builder (no sign-in needed)
        </Link>
      </div>
    </div>
  );
}
