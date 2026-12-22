import { Plus } from "lucide-react";
const readme = [
  [
    "How do I import my current README?",
    "In Custom studio, choose Import. Enter a public GitHub handle to fetch its profile README, enter owner/repository for a project, or open a local Markdown file. Review and edit the text before adding it to your design.",
  ],
  [
    "Where do I put the downloaded files?",
    "Create a public repository named exactly like your GitHub username. Extract the ZIP and review README.md first (keep any existing lines, like a custom snake, if you want to preserve them). Upload README.md, gitfaces/, and the hidden .github folder to the root. Confirm .github/workflows/gitfaces.yml exists on GitHub, allow Actions write permission, and run Refresh GitFaces once from the Actions tab.",
  ],
  [
    "Should I use Download for GitHub (ZIP) or Copy?",
    "Use Download for GitHub so your SVG images live directly inside your own repo and update daily with GitHub Actions (free for public repos, no extra hosting needed). Copying Markdown alone either depends on your GitFaces server being online or needs the ZIP's gitfaces/ folder beside README.md.",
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
    "A public username is enough. GitFaces does not need write access to create your portfolio.",
  ],
];
const home = [
  [
    "Is GitFaces free?",
    "Yes. All templates, editing tools, SVG files and ZIP exports are free. The optional AI chat uses your own OpenAI API key and your provider may charge for requests.",
  ],
  [
    "Can I try a template before signing in?",
    "Yes. Browse designs or type any public GitHub username. Sign in to apply a design, save drafts or download for GitHub.",
  ],
  readme[0],
  readme[2],
  portfolio[0],
  [
    "What does GitFaces save?",
    "Your browser remembers your profile, goal, bookmarks and local layouts. Feedback and ratings are stored on the server. With a free account, Save draft also stores the selected project and your edits, including imported text, on the server. API keys stay out of drafts.",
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
