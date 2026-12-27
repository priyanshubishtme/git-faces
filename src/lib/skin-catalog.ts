import {exhibitions} from "./exhibitions.ts";
import {motionCollection} from "./motion-collection.ts";
import {storiesMeta} from "./data-stories.ts";
import {prints} from "./print-collection.ts";
import {collections} from "./collections.ts";
import {editions} from "./editions.ts";
import {motionThemes} from "./motion-themes.ts";
import { series } from "./banner-series.ts";
import { COMMUNITY } from "./community.ts";
import type { PortfolioSkinMeta, ProfileData, ReadmeSkinMeta } from "./types.ts";

export const README_SKINS: ReadmeSkinMeta[] = [
  ...storiesMeta,
  ...collections,
  ...prints,
  ...series,
  ...COMMUNITY,
  {
    slug: "pixel-studio",
    name: "Pixel Studio",
    description: "An animated pixel room: your location, projects and languages.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Open source"],
    animated: true,
    palettes: ["dark", "warm", "jewel"],
    saves: 60,
    featuredScore: 100,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Kairo Studio", handle: "kairodev", url: "https://github.com" },
  },
  {
    slug: "signature-profile",
    name: "Signature profile",
    description: "A glowing monogram, introduction and profile statistics.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Reference", "Technical"],
    animated: true,
    palettes: ["dark", "jewel", "warm"],
    saves: 30,
    featuredScore: 99,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "contribution-city",
    name: "Contribution City",
    description: "Your year of contributions rendered as a 3D isometric skyline.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Technical"],
    animated: true,
    palettes: ["dark", "warm", "jewel", "light"],
    saves: 46,
    featuredScore: 98,
    previewTheme: "dark",
    recommendedFallback: "commit-grid",
    author: { name: "Maya Lin", handle: "mayalin", url: "https://github.com" },
  },
  {
    slug: "commit-grid",
    name: "Commit Grid",
    description: "Everything drawn in contribution squares, plus a git log --graph bio.",
    kind: "readme",
    tier: "free",
    tags: ["Technical", "Hiring", "Open source"],
    animated: true,
    palettes: ["terminal", "dark", "light", "warm"],
    saves: 54,
    featuredScore: 97,
    previewTheme: "terminal",
    recommendedFallback: "recruiter-ready",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "showcase",
    name: "Showcase",
    description: "The full profile, one click — crisp stat grid and shipping highlights.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Hiring", "Reference"],
    animated: false,
    palettes: ["dark", "warm", "light"],
    saves: 24,
    featuredScore: 96,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "wow-profile",
    name: "Wow profile",
    description: "A bold wordmark with pulsing lights and GitHub stats.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Technical"],
    animated: true,
    palettes: ["dark", "jewel", "terminal"],
    saves: 65,
    featuredScore: 95,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Dev Null", handle: "nullbyte", url: "https://github.com" },
  },
  {
    slug: "recruiter-ready",
    name: "Recruiter-ready",
    description: "Hiring-optimized, fast scan layout with skills, highlights, and impact.",
    kind: "readme",
    tier: "free",
    tags: ["Hiring", "Technical", "Reference"],
    animated: false,
    palettes: ["warm", "light", "dark"],
    saves: 184,
    featuredScore: 94,
    previewTheme: "warm",
    author: { name: "GitFaces Team", handle: "gitfaces", url: "https://github.com/priyanshubishtme/git-faces" },
  },
  {
    slug: "playable-signal",
    name: "Playable Signal",
    description: "A pixel runner moves across your contribution history.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Open source"],
    animated: true,
    palettes: ["terminal", "dark", "jewel"],
    saves: 25,
    featuredScore: 93,
    previewTheme: "terminal",
    recommendedFallback: "crt-terminal",
    author: { name: "Toby Chen", handle: "tobyc", url: "https://github.com" },
  },
  {
    slug: "repo-galaxy",
    name: "Repo Galaxy",
    description: "Your repositories charted as a galaxy of stars colored by language.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Open source", "Animated"],
    animated: true,
    palettes: ["dark", "jewel"],
    saves: 46,
    featuredScore: 92,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Elena Rossi", handle: "elenar", url: "https://github.com" },
  },
  {
    slug: "cinematic",
    name: "Cinematic",
    description: "Animated widgets, full motion widescreen header with live activity pulse.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "jewel", "warm"],
    saves: 30,
    featuredScore: 91,
    previewTheme: "dark",
    recommendedFallback: "recruiter-ready",
    author: { name: "Marco Diaz", handle: "marcod", url: "https://github.com" },
  },
  {
    slug: "night-city",
    name: "Night City",
    description: "Deep midnight horizon with glowing language lights and active commit towers.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "jewel", "terminal"],
    saves: 38,
    featuredScore: 90,
    previewTheme: "jewel",
    recommendedFallback: "neon-skyline",
    author: { name: "Sora Takahashi", handle: "sorabuilds", url: "https://github.com" },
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
    featuredScore: 89,
    previewTheme: "terminal",
    recommendedFallback: "recruiter-ready",
    author: { name: "Dev Null", handle: "nullbyte", url: "https://github.com" },
  },
  {
    slug: "holo-card",
    name: "Holo Card",
    description: "Collector-style holographic developer card featuring streak, stars, and top stack.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated", "Community"],
    animated: true,
    palettes: ["jewel", "dark", "warm"],
    saves: 289,
    featuredScore: 88,
    previewTheme: "jewel",
    recommendedFallback: "swiss-bauhaus-poster",
    author: { name: "Arjun Rao", handle: "arjunrao", url: "https://github.com" },
  },
  {
    slug: "neon-skyline",
    name: "Neon Skyline",
    description: "Weekly contribution towers paired with top-language skyline billboards.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "jewel", "terminal"],
    saves: 198,
    featuredScore: 87,
    previewTheme: "jewel",
    recommendedFallback: "recruiter-ready",
    author: { name: "Sora Takahashi", handle: "sorabuilds", url: "https://github.com" },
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
    featuredScore: 86,
    previewTheme: "warm",
    author: { name: "Lukas Meyer", handle: "lukasm", url: "https://github.com" },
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
    featuredScore: 85,
    previewTheme: "warm",
    author: { name: "Nora Park", handle: "norapark", url: "https://github.com" },
  },
  {
    slug: "title-sequence",
    name: "Title Sequence",
    description: "Widescreen film opening titles introducing your handle, role, and featured builds.",
    kind: "readme",
    tier: "free",
    tags: ["Creative", "Animated"],
    animated: true,
    palettes: ["dark", "warm"],
    saves: 141,
    featuredScore: 84,
    previewTheme: "dark",
    recommendedFallback: "editorial-zine",
    author: { name: "Marco Diaz", handle: "marcod", url: "https://github.com" },
  },
];

export const PORTFOLIO_SKINS: PortfolioSkinMeta[] = [
  ...exhibitions.slice(16),
  ...exhibitions.slice(0,16),
  ...motionCollection.slice(0,6),
  ...editions,
  ...motionCollection.slice(6),
  ...motionThemes,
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
    accentHex: "#E36C42",
    bgHex: "#F3F0E8",
    fgHex: "#171914",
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
    description: "A terminal-style project index with a command prompt and a green-on-black palette.",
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
    tier: "free",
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
    description: "A collectible profile card with a foil border, statistics and featured projects.",
    kind: "portfolio",
    tier: "free",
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
    tier: "free",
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

  if (skin.slug === "signature-profile") score += 16;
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
      if (["commit-grid", "contribution-city", "recruiter-ready", "signature-profile"].includes(skin.slug)) score += 25;
    }
    if (lower.includes("terminal") || lower.includes("shell") || lower.includes("neofetch")) {
      if (["crt-terminal", "commit-grid"].includes(skin.slug)) score += 35;
    }
    if (lower.includes("pixel") || lower.includes("retro") || lower.includes("game")) {
      if (["pixel-studio", "playable-signal"].includes(skin.slug)) score += 35;
    }
    if (lower.includes("hire") || lower.includes("resume") || lower.includes("experience")) {
      if (["recruiter-ready", "swiss-bauhaus-poster", "showcase"].includes(skin.slug)) score += 30;
    }
    boost[skin.slug] = score;
  }
  return boost;
}
