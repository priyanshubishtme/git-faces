"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

type MenuGroup = "learn" | null;

export function Navbar() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<MenuGroup>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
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
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  const isLanding = pathname === "/";

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled || !isLanding
            ? "bg-[#FBF6EC]/88 backdrop-blur-md border-b border-[var(--hairline)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)] flex items-center gap-2 shrink-0"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-[2px] bg-[var(--accent)]"
                aria-hidden="true"
              />
              GitFaces
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-[14px]" aria-label="Primary">
              <Link
                href="/templates"
                className={`transition-colors hover:text-[var(--ink)] ${
                  pathname.startsWith("/templates") ? "text-[var(--ink)] font-medium" : "text-[var(--ink-soft)]"
                }`}
              >
                Templates
              </Link>
              <Link
                href="/builder"
                className={`transition-colors hover:text-[var(--ink)] ${
                  pathname.startsWith("/builder") ? "text-[var(--ink)] font-medium" : "text-[var(--ink-soft)]"
                }`}
              >
                Custom Studio
              </Link>
              <Link
                href="/portfolio"
                className={`transition-colors hover:text-[var(--ink)] ${
                  pathname.startsWith("/portfolio") ? "text-[var(--ink)] font-medium" : "text-[var(--ink-soft)]"
                }`}
              >
                Portfolio
              </Link>
              <Link
                href="/community"
                className={`transition-colors hover:text-[var(--ink)] ${
                  pathname.startsWith("/community") ? "text-[var(--ink)] font-medium" : "text-[var(--ink-soft)]"
                }`}
              >
                Community
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "learn" ? null : "learn")}
                  className="inline-flex items-center gap-1 text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                  aria-expanded={openMenu === "learn"}
                  aria-haspopup="menu"
                >
                  Learn
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openMenu === "learn" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openMenu === "learn" && (
                  <div
                    role="menu"
                    className="absolute left-0 top-9 w-[340px] bg-[#FBF6EC] border border-[var(--hairline)] rounded-[4px] p-4 grid gap-4 z-50"
                  >
                    <div>
                      <p className="micro-label text-[var(--ink-mute)] mb-2">Guides</p>
                      <div className="grid gap-1">
                        <Link href="/learn/readme-tutorial" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">README tutorial</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">Quick 2-minute walkthrough</span>
                        </Link>
                        <Link href="/learn/portfolio-tutorial" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">Portfolio tutorial</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">From username to live link</span>
                        </Link>
                        <Link href="/blog" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">Blog</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">Notes on developer identity</span>
                        </Link>
                      </div>
                    </div>
                    <div className="border-t border-[var(--hairline)] pt-3">
                      <p className="micro-label text-[var(--ink-mute)] mb-2">Tools</p>
                      <div className="grid gap-1">
                        <Link href="/tools/github-wrapped" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">GitHub Wrapped</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">Your year on GitHub as a story</span>
                        </Link>
                        <Link href="/tools/avatars" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">Avatars</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">Developer profile pictures in every theme</span>
                        </Link>
                        <Link href="/tools/readme-agent" className="block px-2 py-1.5 rounded-[2px] hover:bg-black/5">
                          <span className="text-[14px] font-medium text-[var(--ink)] block">README Agent</span>
                          <span className="text-[12px] text-[var(--ink-mute)]">Ask for a README, watch it build live</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/pricing"
                className={`transition-colors hover:text-[var(--ink)] ${
                  pathname.startsWith("/pricing") ? "text-[var(--ink)] font-medium" : "text-[var(--ink-soft)]"
                }`}
              >
                Pricing
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--hairline)] rounded-[3px] text-[13px] text-[var(--ink-mute)] bg-[#FBF6EC]/70 hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="Search templates"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search templates</span>
              <kbd className="font-mono text-[10px] border border-[var(--hairline)] rounded-[2px] px-1 py-0.5 ml-2">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/signin"
              className="hidden sm:inline-flex text-[14px] text-[var(--ink-soft)] hover:text-[var(--ink)] px-2 py-1.5 transition-colors"
            >
              Sign in
            </Link>

            <Link href="/templates" className="hidden sm:inline-flex btn-primary !py-2 !px-3.5 text-[13px]">
              Get started free
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 border border-[var(--hairline)] rounded-[3px] text-[var(--ink)]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#FBF6EC] border-t border-[var(--hairline)] px-5 py-4 grid gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setPaletteOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-2 border border-[var(--hairline)] rounded-[3px] text-[13px] text-[var(--ink-mute)] text-left"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search templates…</span>
            </button>
            <div className="grid gap-1 text-[15px]">
              <Link href="/templates" className="py-1.5 border-b border-[var(--hairline)]">Templates</Link>
              <Link href="/portfolio" className="py-1.5 border-b border-[var(--hairline)]">Portfolio</Link>
              <Link href="/community" className="py-1.5 border-b border-[var(--hairline)]">Community</Link>
              <Link href="/learn/readme-tutorial" className="py-1.5 border-b border-[var(--hairline)]">README Tutorial</Link>
              <Link href="/learn/portfolio-tutorial" className="py-1.5 border-b border-[var(--hairline)]">Portfolio Tutorial</Link>
              <Link href="/tools/github-wrapped" className="py-1.5 border-b border-[var(--hairline)]">GitHub Wrapped</Link>
              <Link href="/tools/avatars" className="py-1.5 border-b border-[var(--hairline)]">Avatars</Link>
              <Link href="/tools/readme-agent" className="py-1.5 border-b border-[var(--hairline)]">README Agent</Link>
              <Link href="/pricing" className="py-1.5 border-b border-[var(--hairline)]">Pricing</Link>
              <Link href="/signin" className="py-1.5">Sign in</Link>
            </div>
            <Link href="/templates" className="btn-primary w-full text-center">
              Get started free
            </Link>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
