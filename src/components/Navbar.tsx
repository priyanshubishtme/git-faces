"use client";
import {useAccess} from "./Access"
import {remembered} from "./session"
import { useEffect, useState } from "react";
import {ThemeSwitch} from "./ThemeSwitch"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

const items = [
  ["Templates", "/templates"],
  ["Portfolio", "/portfolio"],
  ["Custom studio", "/builder"],
  ["Stats & components","/tools/stats"],
  
  ["GitHub Wrapped", "/tools/github-wrapped"],
  ["Developer avatars", "/tools/avatars"],
  ["README agent", "/tools/readme-agent"],
  ["README guide", "/learn/readme-tutorial"],["Portfolio guide","/learn/portfolio-tutorial"],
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
  const {session}=useAccess()
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [templates,setTemplates]=useState(false)
  const [tools, setTools] = useState(false);
  const path = usePathname();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearch(false);
        setMenu(false);
        setTools(false);setTemplates(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((v) => !v);
        setMenu(false);
        setTools(false);setTemplates(false);
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest(".topbar")) {
        setMenu(false);
        setTools(false);setTemplates(false);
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
      const u=new URLSearchParams(location.search).get("u")||remembered()
      keepHandle(/^[a-z0-9-]{1,39}$/i.test(u)?u:"")
    }
    sync()
    window.addEventListener("gitfaces-profile",sync)
    window.addEventListener("profilechanged",sync);window.addEventListener("storage",sync);window.addEventListener("popstate",sync)
    return ()=>{window.removeEventListener("profilechanged",sync);window.removeEventListener("storage",sync);window.removeEventListener("gitfaces-profile",sync);window.removeEventListener("popstate",sync)}
  },[path])
  function destination(url:string){
    if(!handle||!["/inspiration","/builder","/templates","/portfolio","/tools/stats"].includes(url.split("?")[0]))return url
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
            setTools(false);setTemplates(false);
          }
        }}
      >
        <div className="wrap bar">
          <Brand />
          <nav className={menu ? "links expanded" : "links"}>
            <div className="tools templateMenu">
              <button aria-label="Template options" aria-expanded={templates} onClick={()=>{setTools(false);setTemplates(!templates)}}>Templates <ChevronDown size={15}/></button>
              {templates&&<div className="dropdown"><Link href={destination("/templates")}>README designs</Link><Link href={destination("/inspiration")}>Inspiration ↗</Link></div>}
            </div>
            {links.slice(1,3)}
            <Link className="profileLink" href="/signin">
              {session?.account?"My profile":"Sign in"}
            </Link>
            <div className="tools">
              <button aria-expanded={tools} onClick={() => {setTemplates(false);setTools(!tools)}}>
                Tools <ChevronDown size={14} />
              </button>
              {tools && <div className="dropdown">{links.slice(3)}</div>}
            </div>
            <Link href="/#pricing">Pricing</Link>
          </nav>
          <div className="actions"><ThemeSwitch/>
            <button
              aria-label="Search templates and pages"
              className="find"
              onClick={() => {
                setSearch(true);
                setTools(false);setTemplates(false);
                setMenu(false);
              }}
            >
              <Search size={17} />
              <kbd>Ctrl K</kbd>
            </button>
            <Link href="/signin" className="login">
              {session?.account?"My profile":"Sign in"}
            </Link>
            <Link href={session?.account?destination("/templates"):"/signin?mode=register"} className="start">
              {session?.account?"Create":"Sign up"} <ArrowUpRight size={16} />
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
