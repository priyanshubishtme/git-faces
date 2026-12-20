import type { Design } from "./design.ts";
export const profileLayouts: {
  owner: string;
  summary: string;
  layout: Design;
}[] = [
  {
    owner: "anuraghazra",
    summary:
      "Lead with a stats card, then feature one repository and your languages.",
    layout: {
      name: "Stats first",
      hero: "glassmorphism-hero",
      palette: "dark",
      accent: "cyan",
      blocks: ["hero", "stats", "pin", "ring", "repos"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "cassidoo",
    summary:
      "Give a personal introduction and let a short project list do the talking.",
    layout: {
      name: "Side projects",
      hero: "editorial-zine",
      palette: "warm",
      accent: "copper",
      blocks: ["hero", "about", "repos", "social", "faq"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "DenverCoder1",
    summary: "Pair an animated introduction with project cards and a streak.",
    layout: {
      name: "Live introduction",
      hero: "neon-pulse-banner",
      palette: "jewel",
      accent: "purple",
      blocks: [
        "hero",
        "typing",
        "social",
        "spotlight",
        "skills",
        "stats",
        "streak",
      ],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "codeSTACKr",
    summary: "Put social links and tools near the top for a creator profile.",
    layout: {
      name: "Creator kit",
      hero: "vinyl-sleeve",
      palette: "dark",
      accent: "red",
      blocks: ["hero", "about", "social", "skills", "pin", "faq"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "guilyx",
    summary:
      "Use a compact identity panel, research links and a workflow diagram.",
    layout: {
      name: "Research desk",
      hero: "cyanotype",
      palette: "light",
      accent: "cyan",
      blocks: ["hero", "whoami", "social", "repos", "diagram", "languages"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "ryo-ma",
    summary: "Place milestones above a concise profile summary.",
    layout: {
      name: "Trophy shelf",
      hero: "mission-patch",
      palette: "dark",
      accent: "green",
      blocks: ["hero", "trophies", "stats", "spotlight"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "athul",
    summary: "Keep the focus on one introduction and a few links.",
    layout: {
      name: "Short bio",
      hero: "typewriter-intro",
      palette: "warm",
      accent: "slate",
      blocks: ["hero", "about", "social"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "lowlighter",
    summary: "Combine a lead project with daily and weekly activity patterns.",
    layout: {
      name: "Activity report",
      hero: "neural-pulse-lattice",
      palette: "terminal",
      accent: "green",
      blocks: ["hero", "pin", "overview", "rhythm", "ring", "heatmap"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "abhisheknaiidu",
    summary: "Make it easy to contact you before readers explore your work.",
    layout: {
      name: "Freelance",
      hero: "boarding-pass",
      palette: "light",
      accent: "copper",
      blocks: ["hero", "social", "about", "pin", "skills", "stats"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "rahuldkjain",
    summary:
      "Show a tool stack with icons, followed by languages and projects.",
    layout: {
      name: "Toolbox",
      hero: "swiss-bauhaus-poster",
      palette: "warm",
      accent: "red",
      blocks: ["hero", "about", "skills", "social", "languages", "repos"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "mayhemantt",
    summary: "Mix graphic badges with an animated activity trail.",
    layout: {
      name: "Badge wall",
      hero: "holographic-foil",
      palette: "jewel",
      accent: "purple",
      blocks: ["hero", "typing", "social", "skills", "trophies", "snake"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
  {
    owner: "Anmol-Baranwal",
    summary:
      "Introduce your work with a graphic banner and a project showcase.",
    layout: {
      name: "Launch board",
      hero: "brutalist-slab",
      palette: "dark",
      accent: "copper",
      blocks: ["hero", "spotlight", "social", "about", "pin", "overview"],
      role: "Software developer",
      phrase: "Explore my projects and contributions",
    },
  },
];
