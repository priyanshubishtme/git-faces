import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[#FBF6EC]/85 mt-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <Link href="/" className="text-[18px] font-semibold tracking-[-0.02em] inline-flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[var(--accent)]" aria-hidden="true" />
            GitFaces
          </Link>
          <p className="text-[14px] text-[var(--ink-soft)] mt-3 max-w-[34ch]">
            Turn the work you already pushed into a profile README, a portfolio website, and a living portrait.
          </p>
          <p className="micro-label text-[var(--ink-mute)] mt-6">
            Nothing changes until you approve it.
          </p>
        </div>

        <div>
          <p className="micro-label text-[var(--ink-mute)] mb-3">Product</p>
          <ul className="grid gap-2 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/templates" className="hover:text-[var(--ink)]">README Builder</Link></li>
            <li><Link href="/portfolio" className="hover:text-[var(--ink)]">Portfolios</Link></li>
            <li><Link href="/portfolio/builder" className="hover:text-[var(--ink)]">Portfolio Wizard</Link></li>
            <li><Link href="/community" className="hover:text-[var(--ink)]">Community</Link></li>
            <li><Link href="/pricing" className="hover:text-[var(--ink)]">Pricing</Link></li>
          </ul>
        </div>

        <div>
          <p className="micro-label text-[var(--ink-mute)] mb-3">Tools</p>
          <ul className="grid gap-2 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/tools/github-wrapped" className="hover:text-[var(--ink)]">GitHub Wrapped</Link></li>
            <li><Link href="/tools/avatars" className="hover:text-[var(--ink)]">Avatars</Link></li>
            <li><Link href="/tools/readme-agent" className="hover:text-[var(--ink)]">README Agent</Link></li>
          </ul>
        </div>

        <div>
          <p className="micro-label text-[var(--ink-mute)] mb-3">Learn</p>
          <ul className="grid gap-2 text-[14px] text-[var(--ink-soft)]">
            <li><Link href="/learn/readme-tutorial" className="hover:text-[var(--ink)]">README Tutorial</Link></li>
            <li><Link href="/learn/portfolio-tutorial" className="hover:text-[var(--ink)]">Portfolio Tutorial</Link></li>
            <li><Link href="/blog" className="hover:text-[var(--ink)]">Blog</Link></li>
            <li><Link href="/signin" className="hover:text-[var(--ink)]">Sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--hairline)]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <p className="micro-label text-[var(--ink-mute)]">
            © {new Date().getFullYear()} GitFaces · Built with public GitHub data
          </p>
          <p className="micro-label text-[var(--ink-mute)]">
            Original community credits preserved on every template
          </p>
        </div>
      </div>
    </footer>
  );
}
