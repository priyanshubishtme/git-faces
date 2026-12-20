import type { PortfolioSkinMeta, ProfileData, ReadmeSkinMeta } from "./types.ts";

export const README_SKINS: ReadmeSkinMeta[] = [
  {
    slug: "recruiter-ready",
    name: "Recruiter-ready",
    description: "Fast-scan layout built for hiring managers with skills, highlights, and impact.",
    kind: "readme",
    tier: "free",
    tags: ["Hiring", "Technical", "Minimal"],
    animated: false,
    palettes: ["warm", "light", "dark"],
    saves: 184,
    featuredScore: 99,
    previewTheme: "warm",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "pixel-studio",
    name: "Pixel Studio",
    description: "Animated pixel room where window weather, monitor commits, and bookshelf languages react live.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Open source"],
    animated: true,
    palettes: ["dark", "warm", "jewel"],
    saves: 312,
    featuredScore: 98,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Kairo Studio", handle: "kairodev", url: "https://github.com" },
  },
  {
    slug: "contribution-city",
    name: "Contribution City",
    description: "Your last year of GitHub contributions rendered as an isometric skyline.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Technical"],
    animated: true,
    palettes: ["warm", "dark", "jewel", "light"],
    saves: 267,
    featuredScore: 97,
    previewTheme: "warm",
    recommendedFallback: "recruiter-ready",
    author: { name: "Maya Lin", handle: "mayalin", url: "https://github.com" },
  },
  {
    slug: "crt-terminal",
    name: "CRT Terminal",
    description: "Monospace readout with scanlines, color bars, stack summary, and live repo list.",
    kind: "readme",
    tier: "free",
    tags: ["Technical", "Open source", "Creative"],
    animated: true,
    palettes: ["terminal", "dark", "warm"],
    saves: 241,
    featuredScore: 96,
    previewTheme: "terminal",
    recommendedFallback: "recruiter-ready",
    author: { name: "Dev Null", handle: "nullbyte", url: "https://github.com" },
  },
  {
    slug: "neon-skyline",
    name: "Neon Skyline",
    description: "Weekly contribution towers paired with top-language skyline billboards.",
    kind: "readme",
    tier: "pro",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "jewel", "terminal"],
    saves: 198,
    featuredScore: 95,
    previewTheme: "jewel",
    recommendedFallback: "contribution-city",
    author: { name: "Sora Takahashi", handle: "sorabuilds", url: "https://github.com" },
  },
  {
    slug: "repo-galaxy",
    name: "Repo Galaxy",
    description: "Your repositories charted as stars — sized by stargazers and tinted by language.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Open source", "Animated"],
    animated: true,
    palettes: ["dark", "jewel"],
    saves: 215,
    featuredScore: 94,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Elena Rossi", handle: "elenar", url: "https://github.com" },
  },
  {
    slug: "swiss-bauhaus-poster",
    name: "Swiss-Bauhaus Poster",
    description: "Editorial poster grid with bold typography, hairlines, and crisp stat blocks.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Hiring", "Reference"],
    animated: false,
    palettes: ["warm", "light", "dark"],
    saves: 176,
    featuredScore: 93,
    previewTheme: "warm",
    author: { name: "Lukas Meyer", handle: "lukasm", url: "https://github.com" },
  },
  {
    slug: "holo-card",
    name: "Holo Card",
    description: "Collector-style holographic developer card featuring streak, stars, and top stack.",
    kind: "readme",
    tier: "pro",
    tags: ["Creative", "Animated", "Community"],
    animated: true,
    palettes: ["jewel", "dark", "warm"],
    saves: 289,
    featuredScore: 92,
    previewTheme: "jewel",
    recommendedFallback: "swiss-bauhaus-poster",
    author: { name: "Arjun Rao", handle: "arjunrao", url: "https://github.com" },
  },
  {
    slug: "playable-signal",
    name: "Playable Signal",
    description: "Contribution grid styled like a retro arcade signal run with animated sprite.",
    kind: "readme",
    tier: "pro",
    tags: ["Creative", "Animated", "Open source"],
    animated: true,
    palettes: ["terminal", "dark", "jewel"],
    saves: 164,
    featuredScore: 90,
    previewTheme: "terminal",
    recommendedFallback: "crt-terminal",
    author: { name: "Toby Chen", handle: "tobyc", url: "https://github.com" },
  },
  {
    slug: "commit-grid",
    name: "Commit Grid",
    description: "Clean 52-week contribution heatmap with streak metrics and language breakdown.",
    kind: "readme",
    tier: "free",
    tags: ["Technical", "Hiring", "Reference"],
    animated: false,
    palettes: ["light", "warm", "dark"],
    saves: 202,
    featuredScore: 89,
    previewTheme: "light",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "editorial-zine",
    name: "Editorial Zine",
    description: "Independent print-magazine header paired with structured repo notes and links.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Hiring", "Community"],
    animated: false,
    palettes: ["warm", "light"],
    saves: 118,
    featuredScore: 87,
    previewTheme: "warm",
    author: { name: "Nora Park", handle: "norapark", url: "https://github.com" },
  },
  {
    slug: "title-sequence",
    name: "Title Sequence",
    description: "Widescreen film opening titles introducing your handle, role, and featured builds.",
    kind: "readme",
    tier: "pro",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "warm"],
    saves: 141,
    featuredScore: 85,
    previewTheme: "dark",
    recommendedFallback: "editorial-zine",
    author: { name: "Marco Diaz", handle: "marcod", url: "https://github.com" },
  },
];

export const PORTFOLIO_SKINS: PortfolioSkinMeta[] = [
  {
    slug: "kinetic-editorial",
    name: "Kinetic Editorial",
    description: "Warm cream editorial canvas with oversized grotesque display type and hairline project index.",
    kind: "portfolio",
    tier: "free",
    style: "Editorial",
    tags: ["Editorial", "Creative", "Hiring"],
    animated: true,
    likes: 412,
    saves: 189,
    author: { name: "Hannah Klein", handle: "hannahk", url: "https://github.com" },
    accentHex: "#C4572B",
    bgHex: "#FBF6EC",
    fgHex: "#0A0A0A",
  },
  {
    slug: "one-page-resume",
    name: "One-Page Résumé",
    description: "Single-scroll recruiter résumé built straight from your repositories, languages, and activity.",
    kind: "portfolio",
    tier: "free",
    style: "Recruiter",
    tags: ["Recruiter", "Minimal", "Technical"],
    animated: false,
    likes: 356,
    saves: 248,
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
    accentHex: "#2F8F4E",
    bgHex: "#FFFFFF",
    fgHex: "#0D1117",
  },
  {
    slug: "terminal-os",
    name: "Portfolio OS",
    description: "Interactive shell and tabbed file explorer where visitors inspect your shipped code like a repo.",
    kind: "portfolio",
    tier: "free",
    style: "Technical",
    tags: ["Technical", "Creative", "Open source"],
    animated: true,
    likes: 288,
    saves: 162,
    author: { name: "Dev Null", handle: "nullbyte", url: "https://github.com" },
    accentHex: "#39FF6F",
    bgHex: "#090D0A",
    fgHex: "#D9FFE1",
  },
  {
    slug: "poster-self",
    name: "Poster Self",
    description: "Swiss-style vertical poster that presents your name, stack bars, and work in one bold frame.",
    kind: "portfolio",
    tier: "free",
    style: "Creative",
    tags: ["Creative", "Editorial"],
    animated: false,
    likes: 214,
    saves: 115,
    author: { name: "Lukas Meyer", handle: "lukasm", url: "https://github.com" },
    accentHex: "#D14B3B",
    bgHex: "#F4EFE6",
    fgHex: "#111111",
  },
  {
    slug: "the-room",
    name: "The Room",
    description: "Spatial 3D-inspired studio card layout with depth cards for repos, metrics, and contact.",
    kind: "portfolio",
    tier: "pro",
    style: "3D",
    tags: ["3D", "Creative", "Product"],
    animated: true,
    likes: 504,
    saves: 301,
    author: { name: "Nahuel Studio", handle: "nahueldev", url: "https://github.com" },
    accentHex: "#C4572B",
    bgHex: "#14110E",
    fgHex: "#FBF6EC",
  },
  {
    slug: "collector-card",
    name: "Collector Card",
    description: "Interactive developer trading card front & back showing your stats, streak, and top builds.",
    kind: "portfolio",
    tier: "pro",
    style: "Product",
    tags: ["Product", "Creative", "3D"],
    animated: true,
    likes: 379,
    saves: 210,
    author: { name: "Arjun Rao", handle: "arjunrao", url: "https://github.com" },
    accentHex: "#7C4DFF",
    bgHex: "#100D1B",
    fgHex: "#F8F5FF",
  },
  {
    slug: "material-journal",
    name: "Material Journal",
    description: "Calm engineering notebook featuring case-study cards, language notes, and reading rhythm.",
    kind: "portfolio",
    tier: "free",
    style: "Editorial",
    tags: ["Editorial", "Product", "Hiring"],
    animated: false,
    likes: 193,
    saves: 108,
    author: { name: "Nora Park", handle: "norapark", url: "https://github.com" },
    accentHex: "#5A6577",
    bgHex: "#F7F5F0",
    fgHex: "#1A1917",
  },
  {
    slug: "immersive-engineer",
    name: "Immersive Engineer",
    description: "High-contrast dark product showcase built for senior systems and full-stack engineers.",
    kind: "portfolio",
    tier: "pro",
    style: "Technical",
    tags: ["Technical", "Product", "Hiring"],
    animated: true,
    likes: 332,
    saves: 198,
    author: { name: "Sora Takahashi", handle: "sorabuilds", url: "https://github.com" },
    accentHex: "#0E9AA7",
    bgHex: "#0D1117",
    fgHex: "#F0F6FC",
  },
];

export function getReadmeSkin(slug: string): ReadmeSkinMeta | undefined {
  return README_SKINS.find((s) => s.slug === slug);
}

export function getPortfolioSkin(slug: string): PortfolioSkinMeta | undefined {
  return PORTFOLIO_SKINS.find((s) => s.slug === slug);
}

export function computeMatchScore(skin: ReadmeSkinMeta, profile: ProfileData): number {
  let score = 68;
  const topLangs = profile.languages.map((l) => l.name.toLowerCase());
  const hasSystems = topLangs.some((l) => ["rust", "go", "c", "c++"].includes(l));
  const hasWeb = topLangs.some((l) => ["typescript", "javascript", "css", "html"].includes(l));

  if (profile.contributions.total > 500 && skin.slug.includes("city")) score += 18;
  if (profile.contributions.total > 300 && skin.animated) score += 8;
  if (profile.totalStars >= 50 && skin.slug === "repo-galaxy") score += 20;
  if (hasSystems && skin.tags.includes("Technical")) score += 12;
  if (hasWeb && skin.tags.includes("Creative")) score += 10;
  if (profile.publicRepos >= 10 && skin.tags.includes("Hiring")) score += 9;
  if (profile.location && skin.slug === "pixel-studio") score += 10;

  return Math.min(98, score);
}

export function rankSimilarToReadme(currentReadme: string): Record<string, number> {
  const lower = currentReadme.toLowerCase();
  const boost: Record<string, number> = {};
  for (const skin of README_SKINS) {
    let score = 0;
    if (lower.includes("typing") || lower.includes("svg") || lower.includes("animation")) {
      if (skin.animated) score += 25;
    }
    if (lower.includes("stats") || lower.includes("streak") || lower.includes("graph")) {
      if (["commit-grid", "contribution-city", "recruiter-ready"].includes(skin.slug)) score += 25;
    }
    if (lower.includes("terminal") || lower.includes("shell") || lower.includes("neofetch")) {
      if (skin.slug === "crt-terminal") score += 35;
    }
    if (lower.includes("pixel") || lower.includes("retro") || lower.includes("game")) {
      if (["pixel-studio", "playable-signal"].includes(skin.slug)) score += 35;
    }
    if (lower.includes("hire") || lower.includes("resume") || lower.includes("experience")) {
      if (["recruiter-ready", "swiss-bauhaus-poster"].includes(skin.slug)) score += 30;
    }
    boost[skin.slug] = score;
  }
  return boost;
}
