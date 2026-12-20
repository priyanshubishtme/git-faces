import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[#FBF6EC]/90 mt-28">
      <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-5 gap-12">
        <div className="col-span-2 grid gap-4 content-start">
          <Link href="/" className="text-[18px] font-semibold tracking-[-0.025em] inline-flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[var(--accent)]" aria-hidden="true" />
            GitFaces
          </Link>
          <p className="text-[14px] text-[var(--ink-soft)] leading-[1.6] max-w-[36ch]">
            Turn the work you already pushed into a profile README, a portfolio website, and a living summary in under a minute.
          </p>
          <p className="micro-label text-[var(--ink-mute)] pt-2">
            Nothing changes on GitHub until you approve the pull request.
          </p>
        </div>

        <div className="grid gap-3 content-start">
          <p className="micro-label text-[var(--ink-mute)]">Product</p>
          <ul className="grid gap-2.5 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/templates" className="hover:text-[var(--ink)]">README Templates</Link></li>
            <li><Link href="/builder" className="hover:text-[var(--ink)]">Custom Studio</Link></li>
            <li><Link href="/portfolio" className="hover:text-[var(--ink)]">Portfolios</Link></li>
            <li><Link href="/portfolio/builder" className="hover:text-[var(--ink)]">Portfolio Wizard</Link></li>
            <li><Link href="/pricing" className="hover:text-[var(--ink)]">Pricing</Link></li>
          </ul>
        </div>

        <div className="grid gap-3 content-start">
          <p className="micro-label text-[var(--ink-mute)]">Tools</p>
          <ul className="grid gap-2.5 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/tools/github-wrapped" className="hover:text-[var(--ink)]">GitHub Wrapped</Link></li>
            <li><Link href="/tools/avatars" className="hover:text-[var(--ink)]">Developer Avatars</Link></li>
            <li><Link href="/tools/readme-agent" className="hover:text-[var(--ink)]">README Agent</Link></li>
          </ul>
        </div>

        <div className="grid gap-3 content-start">
          <p className="micro-label text-[var(--ink-mute)]">Learn</p>
          <ul className="grid gap-2.5 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/learn/readme-tutorial" className="hover:text-[var(--ink)]">README Tutorial</Link></li>
            <li><Link href="/learn/portfolio-tutorial" className="hover:text-[var(--ink)]">Portfolio Tutorial</Link></li>
            <li><Link href="/blog" className="hover:text-[var(--ink)]">Journal</Link></li>
            <li><Link href="/signin" className="hover:text-[var(--ink)]">Sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--hairline)]">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <p className="micro-label text-[var(--ink-mute)]">
            © {new Date().getFullYear()} GitFaces · Public GitHub data, no sign-in needed to preview
          </p>
          <p className="micro-label text-[var(--ink-mute)]">
            Warm Studio Edition
          </p>
        </div>
      </div>
    </footer>
  );
}
