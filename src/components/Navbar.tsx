"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

export function Navbar() {
  const pathname = usePathname();
  const [learnOpen, setLearnOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setLearnOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setLearnOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    setLearnOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const overDarkHero = pathname === "/" && !scrolled;

  const linkCls = (active: boolean) =>
    `text-[13px] font-mono uppercase tracking-[0.06em] transition-colors whitespace-nowrap ${
      overDarkHero
        ? active
          ? "text-[#D7FF62]"
          : "text-[#F3F0E8]/75 hover:text-[#F3F0E8]"
        : active
        ? "text-[#E36C42]"
        : "text-[#3D4037] hover:text-[#171914]"
    }`;

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          overDarkHero
            ? "bg-transparent border-b border-[#F3F0E8]/10"
            : "bg-[#F3F0E8]/94 backdrop-blur-md border-b border-[rgba(23,25,20,0.12)]"
        }`}
      >
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 h-[72px] flex items-center justify-between gap-8">
          <div className="flex items-center gap-10">
            <Link
              href="/"
              className={`font-display text-[19px] font-semibold tracking-[-0.03em] inline-flex items-center gap-2.5 shrink-0 transition-colors ${
                overDarkHero ? "text-[#F3F0E8]" : "text-[#171914]"
              }`}
            >
              <span
                className={`inline-block w-2.5 h-2.5 rounded-[1px] ${
                  overDarkHero ? "bg-[#D7FF62]" : "bg-[#E36C42]"
                }`}
                aria-hidden="true"
              />
              GitFaces
            </Link>

            <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
              <Link href="/templates" className={linkCls(pathname.startsWith("/templates"))}>
                Templates
              </Link>
              <Link href="/builder" className={linkCls(pathname.startsWith("/builder"))}>
                Studio
              </Link>
              <Link href="/portfolio" className={linkCls(pathname.startsWith("/portfolio"))}>
                Portfolio
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLearnOpen((v) => !v)}
                  className={`${linkCls(
                    pathname.startsWith("/learn") || pathname.startsWith("/tools") || pathname.startsWith("/blog"),
                  )} inline-flex items-center gap-1 cursor-pointer`}
                  aria-expanded={learnOpen}
                  aria-haspopup="menu"
                >
                  Learn
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      learnOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {learnOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-10 w-[320px] bg-[#171914] text-[#F3F0E8] border border-[#F3F0E8]/18 rounded-[3px] p-4 grid gap-4 z-50"
                  >
                    <div className="grid gap-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7FF62] px-2 pb-1">
                        Guides
                      </p>
                      <Link href="/learn/readme-tutorial" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">README tutorial</span>
                        <span className="text-[12px] text-[#9A9C92]">Visual 4-step walkthrough</span>
                      </Link>
                      <Link href="/learn/portfolio-tutorial" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">Portfolio tutorial</span>
                        <span className="text-[12px] text-[#9A9C92]">Publish a static site</span>
                      </Link>
                      <Link href="/blog" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">Journal</span>
                        <span className="text-[12px] text-[#9A9C92]">Developer identity notes</span>
                      </Link>
                    </div>
                    <div className="border-t border-[#F3F0E8]/12 pt-3 grid gap-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E36C42] px-2 pb-1">
                        Tools
                      </p>
                      <Link href="/tools/github-wrapped" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">GitHub Wrapped</span>
                        <span className="text-[12px] text-[#9A9C92]">Your year in code</span>
                      </Link>
                      <Link href="/tools/avatars" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">Avatars</span>
                        <span className="text-[12px] text-[#9A9C92]">Themed developer portraits</span>
                      </Link>
                      <Link href="/tools/readme-agent" className="block px-2 py-2 rounded-[2px] hover:bg-white/5">
                        <span className="text-[14px] font-medium block">README Agent</span>
                        <span className="text-[12px] text-[#9A9C92]">Prompt a README live</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/pricing" className={linkCls(pathname.startsWith("/pricing"))}>
                Pricing
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className={`hidden lg:inline-flex items-center gap-2 px-3 py-1.5 border rounded-[2px] text-[12px] font-mono transition-colors cursor-pointer ${
                overDarkHero
                  ? "border-[#F3F0E8]/20 text-[#F3F0E8]/70 hover:border-[#D7FF62] hover:text-[#D7FF62]"
                  : "border-[rgba(23,25,20,0.16)] text-[#5D6056] hover:border-[#171914] hover:text-[#171914]"
              }`}
              aria-label="Search templates"
            >
              <Search className="w-3.5 h-3.5" />
              <kbd className="text-[10px] tracking-[0.06em]">⌘K</kbd>
            </button>

            <Link
              href="/signin"
              className={`hidden sm:inline-flex px-3 py-2 text-[12px] font-mono uppercase tracking-[0.06em] transition-colors whitespace-nowrap ${
                overDarkHero
                  ? "text-[#F3F0E8]/80 hover:text-[#D7FF62]"
                  : "text-[#3D4037] hover:text-[#171914]"
              }`}
            >
              Sign in
            </Link>

            <Link
              href="/templates"
              className={`hidden sm:inline-flex !py-2 !px-4 whitespace-nowrap ${
                overDarkHero ? "btn-accent" : "btn-primary"
              }`}
            >
              Build my face
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 border rounded-[2px] ${
                overDarkHero
                  ? "border-[#F3F0E8]/25 text-[#F3F0E8]"
                  : "border-[rgba(23,25,20,0.2)] text-[#171914]"
              }`}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#171914] text-[#F3F0E8] border-t border-[#F3F0E8]/14 px-6 py-5 grid gap-3">
            <div className="grid text-[14px] font-mono uppercase tracking-[0.06em]">
              <Link href="/templates" className="py-2.5 border-b border-[#F3F0E8]/12">Templates</Link>
              <Link href="/builder" className="py-2.5 border-b border-[#F3F0E8]/12">Studio</Link>
              <Link href="/portfolio" className="py-2.5 border-b border-[#F3F0E8]/12">Portfolio</Link>
              <Link href="/learn/readme-tutorial" className="py-2.5 border-b border-[#F3F0E8]/12">README Guide</Link>
              <Link href="/learn/portfolio-tutorial" className="py-2.5 border-b border-[#F3F0E8]/12">Portfolio Guide</Link>
              <Link href="/tools/github-wrapped" className="py-2.5 border-b border-[#F3F0E8]/12">Wrapped</Link>
              <Link href="/pricing" className="py-2.5 border-b border-[#F3F0E8]/12">Pricing</Link>
              <Link href="/signin" className="py-2.5">Sign in</Link>
            </div>
            <Link href="/templates" className="btn-accent w-full text-center mt-2">
              Build my face
            </Link>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
