import Link from "next/link";
import { Star, GitPullRequest, CircleDot } from "lucide-react";
import { Brand } from "./Navbar";

const github = "https://github.com/priyanshubishtme/git-faces";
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
      ["FAQs", "/#faq"],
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
            <p>Build a README and portfolio. Free for life.</p><Link className="footStart" href="/#workspace">How saving works ↗</Link>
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
          <nav aria-label="Open source" className="communityNav">
            <a href={github} target="_blank" rel="noreferrer"><Star size={16}/>Star on GitHub</a>
            <a href={github+"/blob/main/CONTRIBUTING.md"} target="_blank" rel="noreferrer"><GitPullRequest size={16}/>Contribute</a>
            <a href={github+"/issues/new/choose"} target="_blank" rel="noreferrer"><CircleDot size={16}/>Report an issue</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
