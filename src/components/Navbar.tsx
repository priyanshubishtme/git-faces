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
    const onScroll = () => setScrolled(window.scrollY > 20);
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

  const isLanding = pathname === "/";

  const navLinkClass = (active: boolean) =>
    `px-2 py-1 text-[14px] transition-colors whitespace-nowrap ${
      active
        ? "text-[var(--ink)] font-medium"
        : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
    }`;

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled || !isLanding
            ? "bg-[#FBF6EC]/92 backdrop-blur-md border-b border-[var(--hairline)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 h-[68px] flex items-center justify-between gap-8">
          {/* Left: Wordmark + clean unclustered links */}
          <div className="flex items-center gap-10">
            <Link
              href="/"
              className="text-[18px] font-semibold tracking-[-0.025em] text-[var(--ink)] flex items-center gap-2.5 shrink-0"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[var(--accent)]"
                aria-hidden="true"
              />
              GitFaces
            </Link>

            <nav className="hidden md:flex items-center gap-5" aria-label="Primary">
              <Link href="/templates" className={navLinkClass(pathname.startsWith("/templates"))}>
                Templates
              </Link>
              <Link href="/builder" className={navLinkClass(pathname.startsWith("/builder"))}>
                Studio
              </Link>
              <Link href="/portfolio" className={navLinkClass(pathname.startsWith("/portfolio"))}>
                Portfolio
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLearnOpen((v) => !v)}
                  className={`${navLinkClass(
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
                    className="absolute left-0 top-10 w-[320px] bg-[#FBF6EC] border border-[var(--hairline)] rounded-[6px] p-4 grid gap-4 z-50 shadow-[0_12px_32px_rgba(10,10,10,0.08)]"
                  >
                    <div className="grid gap-1">
                      <p className="micro-label text-[var(--ink-mute)] px-2 pb-1">Guides</p>
                      <Link href="/learn/readme-tutorial" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">README tutorial</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Visual step-by-step guide</span>
                      </Link>
                      <Link href="/learn/portfolio-tutorial" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">Portfolio tutorial</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Go live in under a minute</span>
                      </Link>
                      <Link href="/blog" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">Journal</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Tips on developer profiles</span>
                      </Link>
                    </div>
                    <div className="border-t border-[var(--hairline)] pt-3 grid gap-1">
                      <p className="micro-label text-[var(--ink-mute)] px-2 pb-1">Tools</p>
                      <Link href="/tools/github-wrapped" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">GitHub Wrapped</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Your year on GitHub</span>
                      </Link>
                      <Link href="/tools/avatars" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">Avatars</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Profile pictures in every theme</span>
                      </Link>
                      <Link href="/tools/readme-agent" className="block px-2 py-2 rounded-[4px] hover:bg-black/5">
                        <span className="text-[14px] font-medium block">README Agent</span>
                        <span className="text-[12px] text-[var(--ink-mute)]">Prompt a README live</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/pricing" className={navLinkClass(pathname.startsWith("/pricing"))}>
                Pricing
              </Link>
            </nav>
          </div>

          {/* Right: Calm spaced actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--hairline)] rounded-[4px] text-[13px] text-[var(--ink-mute)] bg-[#FBF6EC]/80 hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="Search templates"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="font-mono text-[10px] border border-[var(--hairline)] rounded-[2px] px-1.5 py-0.5 ml-1">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/signin"
              className="hidden sm:inline-flex text-[14px] text-[var(--ink-soft)] hover:text-[var(--ink)] px-3 py-2 transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>

            <Link
              href="/templates"
              className="hidden sm:inline-flex btn-primary !py-2 !px-4 text-[13px] whitespace-nowrap"
            >
              Get started free
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 border border-[var(--hairline)] rounded-[4px] text-[var(--ink)]"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#FBF6EC] border-t border-[var(--hairline)] px-6 py-5 grid gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setPaletteOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-2.5 border border-[var(--hairline)] rounded-[4px] text-[13px] text-[var(--ink-mute)] text-left"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search templates…</span>
            </button>
            <div className="grid text-[15px]">
              <Link href="/templates" className="py-2.5 border-b border-[var(--hairline)]">Templates</Link>
              <Link href="/builder" className="py-2.5 border-b border-[var(--hairline)]">Custom Studio</Link>
              <Link href="/portfolio" className="py-2.5 border-b border-[var(--hairline)]">Portfolio</Link>
              <Link href="/learn/readme-tutorial" className="py-2.5 border-b border-[var(--hairline)]">README Tutorial</Link>
              <Link href="/learn/portfolio-tutorial" className="py-2.5 border-b border-[var(--hairline)]">Portfolio Tutorial</Link>
              <Link href="/tools/github-wrapped" className="py-2.5 border-b border-[var(--hairline)]">GitHub Wrapped</Link>
              <Link href="/tools/avatars" className="py-2.5 border-b border-[var(--hairline)]">Avatars</Link>
              <Link href="/tools/readme-agent" className="py-2.5 border-b border-[var(--hairline)]">README Agent</Link>
              <Link href="/pricing" className="py-2.5 border-b border-[var(--hairline)]">Pricing</Link>
              <Link href="/signin" className="py-2.5">Sign in</Link>
            </div>
            <Link href="/templates" className="btn-primary w-full text-center mt-1">
              Get started free
            </Link>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
