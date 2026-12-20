export type ContributionDay = {
  date: string;
  count: number;
};

export type LanguageStat = {
  name: string;
  percent: number;
  color: string;
  bytes?: number;
};

export type RepoStat = {
  name: string;
  description?: string;
  language?: string;
  stars: number;
  forks: number;
  url: string;
  homepage?: string;
  updatedAt: string;
  topics: string[];
  isFork?: boolean;
};

export type ProfileData = {
  login: string;
  name: string;
  avatarUrl: string;
  bio?: string;
  location?: string;
  company?: string;
  blog?: string;
  createdAt?: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  contributions: {
    total: number;
    days: ContributionDay[];
    commits?: number;
    prs?: number;
    issues?: number;
    currentStreak: number;
    bestStreak: number;
    activeDays: number;
    busiestDay?: { date: string; count: number };
    estimated?: boolean;
  };
  languages: LanguageStat[];
  repos: RepoStat[];
  pinned: string[];
  currentReadme?: string;
  weather?: { city: string; tempC: number; condition: string };
  source: "live" | "cache" | "sample";
  fetchedAt: string;
};

export type PaletteId = "dark" | "light" | "terminal" | "jewel" | "warm";
export type AccentId = "copper" | "green" | "cyan" | "purple" | "red" | "slate";
export type Tone = "premium" | "technical" | "minimal" | "playful" | "founder";
export type Goal = "get-hired" | "win-clients" | "open-source";

export type SkinOptions = {
  palette: PaletteId;
  accent: AccentId;
  tone?: Tone;
  goal?: Goal;
  showDiagram?: boolean;
  extraSections?: string[];
};

export type SkinAuthor = {
  name: string;
  handle: string;
  url: string;
};

export type ReadmeSkinMeta = {
  slug: string;
  name: string;
  description: string;
  kind: "readme";
  tier: "free" | "pro";
  tags: string[];
  animated: boolean;
  palettes: PaletteId[];
  saves: number;
  featuredScore: number;
  author?: SkinAuthor;
  previewTheme: PaletteId;
  recommendedFallback?: string;
};

export type PortfolioSkinMeta = {
  slug: string;
  name: string;
  description: string;
  kind: "portfolio";
  tier: "free" | "pro";
  style: "3D" | "Creative" | "Technical" | "Editorial" | "Product" | "Recruiter";
  tags: string[];
  animated: boolean;
  likes: number;
  saves: number;
  author: SkinAuthor;
  accentHex: string;
  bgHex: string;
  fgHex: string;
};

export type AccentToken = {
  id: AccentId;
  label: string;
  hex: string;
};

export const ACCENT_TOKENS: AccentToken[] = [
  { id: "copper", label: "Copper", hex: "#C4572B" },
  { id: "green", label: "Green", hex: "#2F8F4E" },
  { id: "cyan", label: "Cyan", hex: "#0E9AA7" },
  { id: "purple", label: "Purple", hex: "#7C4DFF" },
  { id: "red", label: "Red", hex: "#D14B3B" },
  { id: "slate", label: "Slate", hex: "#5A6577" },
];

export const PALETTE_LABELS: Record<PaletteId, string> = {
  dark: "Dark",
  light: "Light",
  terminal: "Terminal",
  jewel: "Jewel tones",
  warm: "Warm",
};
