import { Plus } from "lucide-react";
const readme = [
  [
    "How do I import my current README?",
    "In Custom studio, choose Import. Enter a public GitHub handle to fetch its profile README, enter owner/repository for a project, or open a local Markdown file. Review and edit the text before adding it to your design.",
  ],
  [
    "Where do I put the downloaded files?",
    "Create a public repository named exactly like your GitHub username. Extract the ZIP. Place README.md and the gitfaces folder side by side at the top of that repository. Review the files on a branch before merging.",
  ],
  [
    "Should I use SVG files or live links?",
    "A ZIP keeps the artwork in your repository. Its animation still plays, but the numbers stay at export time. Live image URLs refresh from GitHub through a public GitFaces server. A localhost link only works on your own device.",
  ],
  [
    "What does the snake do?",
    "It travels across your contribution calendar and clears squares as it passes. Darker cells mark busier days. GitFaces renders the animation in an SVG, so the ZIP works without scripts or GitHub Actions.",
  ],
];
const portfolio = [
  [
    "Can I host my portfolio anywhere?",
    "Yes. Extract the ZIP, open index.html to check it, and upload that file to any static host. The included profile.json contains public profile data. You can leave it out of the upload.",
  ],
  [
    "Will my changes appear on the live link?",
    "The live link uses the template, goal and tone with public GitHub data. The ZIP preserves your custom headline, bio, availability and section choices.",
  ],
  [
    "How can I check the mobile layout?",
    "Open the portfolio builder, choose the phone icon above the preview and scroll inside the page. You can switch back to tablet or desktop without losing edits.",
  ],
  [
    "Do I need to connect GitHub?",
    "A public username is enough. You can try a sample profile first. GitFaces does not need write access to create your portfolio.",
  ],
];
const home = [
  [
    "Is GitFaces free?",
    "Yes. All templates, editing tools, SVG files and ZIP exports are free. The optional AI chat uses your own OpenAI API key and your provider may charge for requests.",
  ],
  [
    "Can I try a template before signing in?",
    "Yes. Browse sample designs or type any public GitHub username. My profile remembers your preferred username on this device.",
  ],
  readme[0],
  readme[2],
  portfolio[0],
  [
    "What does GitFaces save?",
    "Bookmarks and saved designs stay in this browser. The GitHub service caches public profile data. The AI designer sends your prompt and layout settings through the GitFaces server to OpenAI only when you ask it to generate a design.",
  ],
];
export function Faq({
  kind = "home",
}: {
  kind?: "home" | "readme" | "portfolio";
}) {
  const entries =
    kind === "home" ? home : kind === "readme" ? readme : portfolio;
  return (
    <section className="wrap questions" id="faq">
      <div>
        <span className="eyebrow">
          <span />
          FAQ
        </span>
        <h2>
          {kind === "home"
            ? "Common questions"
            : kind === "readme"
              ? "README questions"
              : "Portfolio questions"}
        </h2>
      </div>
      <div>
        {entries.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
