"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

const items = [
  ["Templates", "/templates"],
  ["Portfolio", "/portfolio"],
  ["Custom studio", "/builder"],
  ["Stats cards","/tools/stats"],["Inspiration","/inspiration"],
  ["Import README","/builder?tab=import"],["AI designer","/builder?tab=ai"],
  ["GitHub Wrapped", "/tools/github-wrapped"],
  ["Developer avatars", "/tools/avatars"],
  ["README agent", "/tools/readme-agent"],
  ["README guide", "/learn/readme-tutorial"],
  ["Portfolio guide", "/learn/portfolio-tutorial"],
  ["Blog", "/blog"],
];
export function Brand() {
  return (
    <Link href="/" className="brand">
      <img width="34" height="34" alt="" src="/face.svg" />
      GitFaces
    </Link>
  );
}
export function Navbar() {
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tools, setTools] = useState(false);
  const path = usePathname();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearch(false);
        setMenu(false);
        setTools(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((v) => !v);
        setMenu(false);
        setTools(false);
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest(".topbar")) {
        setMenu(false);
        setTools(false);
      }
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  const [handle,keepHandle]=useState("")
  useEffect(()=>{
    function sync(){
      const u=new URLSearchParams(location.search).get("u")||""
      keepHandle(/^[a-z0-9-]{1,39}$/i.test(u)?u:"")
    }
    sync()
    window.addEventListener("gitfaces-profile",sync)
    window.addEventListener("popstate",sync)
    return ()=>{window.removeEventListener("gitfaces-profile",sync);window.removeEventListener("popstate",sync)}
  },[path])
  function destination(url:string){
    if(!handle||!["/builder","/templates","/portfolio","/tools/stats"].includes(url.split("?")[0]))return url
    return url+(url.includes("?")?"&":"?")+"u="+handle
  }
  const links = items.map(([name, url]) => (
    <Link key={url} target={url.startsWith("/builder")?"_blank":undefined} rel="noopener" aria-current={path === url ? "page" : undefined} href={destination(url)}>
      {name}
    </Link>
  ));
  return (
    <>
      <header
        className="topbar"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) {
            setMenu(false);
            setTools(false);
          }
        }}
      >
        <div className="wrap bar">
          <Brand />
          <nav className={menu ? "links expanded" : "links"}>
            {links.slice(0, 3)}
            <Link className="profileLink" href="/signin">
              My profile
            </Link>
            <div className="tools">
              <button aria-expanded={tools} onClick={() => setTools(!tools)}>
                Tools <ChevronDown size={14} />
              </button>
              {tools && <div className="dropdown">{links.slice(3)}</div>}
            </div>
            <Link href="/#pricing">Pricing</Link>
          </nav>
          <div className="actions">
            <button
              aria-label="Search templates and pages"
              className="find"
              onClick={() => {
                setSearch(true);
                setTools(false);
                setMenu(false);
              }}
            >
              <Search size={17} />
              <kbd>Ctrl K</kbd>
            </button>
            <Link href="/signin" className="login">
              My profile
            </Link>
            <Link href="/templates" className="start">
              Get started <ArrowUpRight size={16} />
            </Link>
            <button
              className="mobileToggle"
              aria-label="Toggle menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <CommandPalette open={search} onClose={() => setSearch(false)} />
    </>
  );
}
