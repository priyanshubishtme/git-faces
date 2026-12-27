import Link from "next/link";
import { Brand } from "./Navbar";

const groups = [
  {
    title: "Create",
    pages: [
      ["README templates", "/templates"],
      ["Custom studio", "/builder"],
      ["Portfolio templates", "/portfolio"],
      ["Portfolio builder", "/portfolio/builder"],
    ],
  },
  {
    title: "Tools",
    pages: [
      ["GitHub Wrapped", "/tools/github-wrapped"],
      ["Developer avatars", "/tools/avatars"],
      ["Stats & components","/tools/stats"],
      ["README agent", "/tools/readme-agent"],
      ["My profile", "/signin"],
    ],
  },
  {
    title: "Resources",
    pages: [
      ["README guide", "/learn/readme-tutorial"],
      ["Portfolio guide", "/learn/portfolio-tutorial"],
      ["New showcase","/showcase"],
      ["Inspiration","/inspiration"],
      ["Journal", "/blog"],
      ["Pricing", "/#pricing"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="siteFoot">
      <div className="wrap">
        <div className="footGrid">
          <div>
            <Brand />
            <p>Turn your public GitHub projects into a README and portfolio.</p><Link className="footStart" href="/#workspace">How saving works ↗</Link>
          </div>
          {groups.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              {group.pages.map(([title, url]) => (
                <Link href={url} key={url}>
                  {title}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="footNote">
          <span>© {new Date().getFullYear()} GitFaces</span>
          <a href="https://github.com/priyanshubishtme/git-faces">
            View source ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
