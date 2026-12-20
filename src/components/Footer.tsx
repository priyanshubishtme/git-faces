import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#171914] text-[#F3F0E8] border-t border-[#F3F0E8]/12 mt-20">
      <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-5 gap-12">
        <div className="col-span-2 grid gap-4 content-start">
          <Link href="/" className="font-display text-[20px] font-semibold tracking-[-0.03em] inline-flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 rounded-[1px] bg-[#D7FF62]" aria-hidden="true" />
            GitFaces
          </Link>
          <p className="text-[14px] text-[#A8AA9F] leading-[1.6] max-w-[36ch]">
            Developer Identity Studio. Transform your public GitHub work into a profile README, a portfolio website, and a living activity landscape.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#78966D] pt-1">
            Nothing changes on main until you approve the PR.
          </p>
        </div>

        <div className="grid gap-3 content-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#D7FF62]">Product</p>
          <ul className="grid gap-2.5 text-[14px] text-[#C8C9BF]">
            <li><Link href="/templates" className="hover:text-[#F3F0E8]">README Templates</Link></li>
            <li><Link href="/builder" className="hover:text-[#F3F0E8]">Custom Studio</Link></li>
            <li><Link href="/portfolio" className="hover:text-[#F3F0E8]">Portfolios</Link></li>
            <li><Link href="/portfolio/builder" className="hover:text-[#F3F0E8]">Portfolio Wizard</Link></li>
            <li><Link href="/pricing" className="hover:text-[#F3F0E8]">Pricing</Link></li>
          </ul>
        </div>

        <div className="grid gap-3 content-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#E36C42]">Tools</p>
          <ul className="grid gap-2.5 text-[14px] text-[#C8C9BF]">
            <li><Link href="/tools/github-wrapped" className="hover:text-[#F3F0E8]">GitHub Wrapped</Link></li>
            <li><Link href="/tools/avatars" className="hover:text-[#F3F0E8]">Developer Avatars</Link></li>
            <li><Link href="/tools/readme-agent" className="hover:text-[#F3F0E8]">README Agent</Link></li>
          </ul>
        </div>

        <div className="grid gap-3 content-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#9A9C92]">Learn</p>
          <ul className="grid gap-2.5 text-[14px] text-[#C8C9BF]">
            <li><Link href="/learn/readme-tutorial" className="hover:text-[#F3F0E8]">README Guide</Link></li>
            <li><Link href="/learn/portfolio-tutorial" className="hover:text-[#F3F0E8]">Portfolio Guide</Link></li>
            <li><Link href="/blog" className="hover:text-[#F3F0E8]">Journal</Link></li>
            <li><Link href="/signin" className="hover:text-[#F3F0E8]">Sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F3F0E8]/10">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#77796F]">
          <span>© {new Date().getFullYear()} GitFaces · Developer Identity Studio</span>
          <span>Public GitHub API · Zero sign-in to preview</span>
        </div>
      </div>
    </footer>
  );
}
