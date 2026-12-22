"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { readDesigns, type Design } from "@/lib/design";
import { README_SKINS, PORTFOLIO_SKINS } from "@/lib/skin-catalog";

export function WorkspaceShelf() {
  const [layouts, setLayouts] = useState<Design[]>([]);
  const [login, setLogin] = useState("");
  const [stars, setStars] = useState<string[]>([]);
  useEffect(() => {
    function sync() {
      setLogin("");
      setLayouts(readDesigns());
      try {
        const username = JSON.parse(
          localStorage.getItem("gitfaces_session") || "null",
        )?.login;
        if (typeof username === "string")
          setLogin(encodeURIComponent(username));
        const readme = JSON.parse(
          localStorage.getItem("gitfaces_saved_readme") || "[]",
        );
        const sites =
          JSON.parse(localStorage.getItem("gitfaces_portfolios") || "{}")
            .saved || [];
        setStars([...readme, ...sites]);
      } catch {}
    }
    sync();
    window.addEventListener("profilechanged", sync);
    return () => window.removeEventListener("profilechanged", sync);
  }, []);
  const favorites = [...README_SKINS, ...PORTFOLIO_SKINS].filter((x) =>
    stars.includes(x.slug),
  );
  return (
    <section className="library hairline-card">
      <h2>Your library</h2>
      <p>
        {login
          ? `Reopen a saved Studio layout or bookmarked design for @${decodeURIComponent(login)}. Stored in this browser.`
          : "Reopen saved Studio layouts and bookmarked designs stored in this browser."}
      </p>
      {layouts.map((d) => (
        <div key={d.name}>
          <Link target="_blank" rel="noopener"
            href={
              "/builder?design=" + encodeURIComponent(d.name) + "&u=" + login
            }
          >
            {d.name} <ArrowUpRight size={15} />
          </Link>
          <button
            aria-label={"Remove " + d.name}
            onClick={() => {
              const items = layouts.filter((x) => x.name !== d.name);
              localStorage.setItem("gitfaces_designs", JSON.stringify(items));
              setLayouts(items);
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      {favorites.map((s) => (
        <div key={s.slug}>
          <Link
            href={
              s.kind === "readme"
                ? "/templates?skin=" + s.slug + "&u=" + login
                : "/portfolio/template/" + s.slug + "?u=" + login
            }
          >
            {s.name} <small>{s.kind}</small> <ArrowUpRight size={15} />
          </Link>
        </div>
      ))}
      {!layouts.length && !favorites.length && (
        <p>
          Bookmark a template or save a layout in Custom studio to see it here.
        </p>
      )}
      <div>
        <Link target="_blank" rel="noopener" href={"/builder?tab=import&u=" + login}>
          Import a README <ArrowUpRight size={16} />
        </Link>
      </div>
      <div>
        <Link target="_blank" rel="noopener" href={"/builder?tab=ai&u=" + login}>
          Open AI designer <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
