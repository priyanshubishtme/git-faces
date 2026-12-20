import type { ContributionDay, ProfileData } from "./types.ts";

function buildDeterministicDays(seed: number, totalTarget: number): ContributionDay[] {
  const days: ContributionDay[] = [];
  const today = new Date("2026-12-20T00:00:00Z");
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dayOfWeek = d.getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const wave = 0.65 + 0.35 * Math.sin((365 - i) / 28);
    const r = rand();
    let count = 0;
    if (r > (isWeekend ? 0.48 : 0.24)) {
      count = Math.floor(rand() * 9 * wave) + 1;
      if (r > 0.92) count += 6;
    }
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
    });
  }

  const currentTotal = days.reduce((sum, d) => sum + d.count, 0);
  if (currentTotal > 0 && totalTarget > 0) {
    const scale = totalTarget / currentTotal;
    for (const day of days) {
      day.count = Math.max(0, Math.round(day.count * scale));
    }
  }
  return days;
}

export function computeContributionStats(days: ContributionDay[]) {
  let total = 0;
  let activeDays = 0;
  let bestStreak = 0;
  let running = 0;
  let busiestDay: { date: string; count: number } | undefined;

  for (const d of days) {
    total += d.count;
    if (d.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > bestStreak) bestStreak = running;
      if (!busiestDay || d.count > busiestDay.count) {
        busiestDay = { date: d.date, count: d.count };
      }
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      currentStreak += 1;
    } else if (i < days.length - 1) {
      break;
    }
  }

  return { total, activeDays, currentStreak, bestStreak, busiestDay };
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Python: "#3572A5",
  Rust: "#DEA584",
  Go: "#00ADD8",
  HTML: "#E34C26",
  CSS: "#563D7C",
  SCSS: "#C6538C",
  Shell: "#89E051",
  C: "#555555",
  "C++": "#F34B7D",
  "C#": "#178600",
  Java: "#B07219",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Vue: "#41B883",
  Svelte: "#FF3E00",
  MDX: "#FCB32C",
  Dockerfile: "#384D54",
  GLSL: "#5686A5",
};

export function getLanguageColor(name: string): string {
  return LANGUAGE_COLORS[name] ?? "#8A8378";
}

export function buildSampleProfile(login = "priyanshubishtme"): ProfileData {
  const days = buildDeterministicDays(42, 842);
  const stats = computeContributionStats(days);

  return {
    login,
    name: login === "priyanshubishtme" ? "Priyanshu Bisht" : login,
    avatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    bio: "Building calm developer tools, web interfaces, and open-source utilities.",
    location: "India",
    company: "@git-faces",
    blog: "https://github.com/" + login,
    createdAt: "2022-04-12T00:00:00Z",
    followers: 128,
    following: 42,
    publicRepos: 28,
    totalStars: 314,
    contributions: {
      total: stats.total,
      days,
      commits: Math.round(stats.total * 0.78),
      prs: Math.round(stats.total * 0.14),
      issues: Math.round(stats.total * 0.08),
      currentStreak: stats.currentStreak || 14,
      bestStreak: stats.bestStreak || 39,
      activeDays: stats.activeDays,
      busiestDay: stats.busiestDay,
      estimated: true,
    },
    languages: [
      { name: "TypeScript", percent: 44, color: "#3178C6" },
      { name: "Python", percent: 24, color: "#3572A5" },
      { name: "CSS", percent: 14, color: "#563D7C" },
      { name: "Rust", percent: 11, color: "#DEA584" },
      { name: "Go", percent: 7, color: "#00ADD8" },
    ],
    repos: [
      {
        name: "git-faces",
        description: "Turn any GitHub profile into a README, portfolio, and living portrait.",
        language: "TypeScript",
        stars: 142,
        forks: 23,
        url: `https://github.com/${login}/git-faces`,
        updatedAt: "2026-12-19T12:00:00Z",
        topics: ["github", "readme", "portfolio", "svg"],
      },
      {
        name: "pixel-terminal",
        description: "Minimal CRT-styled web terminal for exploring repository commit logs.",
        language: "TypeScript",
        stars: 68,
        forks: 9,
        url: `https://github.com/${login}/pixel-terminal`,
        updatedAt: "2026-12-10T09:15:00Z",
        topics: ["terminal", "cli", "retro"],
      },
      {
        name: "commit-pulse",
        description: "Tiny Rust CLI that visualizes daily git streaks right in your shell.",
        language: "Rust",
        stars: 54,
        forks: 7,
        url: `https://github.com/${login}/commit-pulse`,
        updatedAt: "2026-11-28T17:40:00Z",
        topics: ["rust", "git", "analytics"],
      },
      {
        name: "draft-notes",
        description: "Local-first markdown scratchpad with instant keyboard command palette.",
        language: "Python",
        stars: 31,
        forks: 4,
        url: `https://github.com/${login}/draft-notes`,
        updatedAt: "2026-11-12T10:00:00Z",
        topics: ["markdown", "notes", "productivity"],
      },
      {
        name: "edge-cache-kit",
        description: "Lightweight TTL response caching helper for serverless API routes.",
        language: "Go",
        stars: 19,
        forks: 2,
        url: `https://github.com/${login}/edge-cache-kit`,
        updatedAt: "2026-10-30T14:22:00Z",
        topics: ["cache", "go", "serverless"],
      },
    ],
    pinned: ["git-faces", "pixel-terminal", "commit-pulse"],
    weather: { city: "New Delhi", tempC: 18, condition: "Clear" },
    source: "sample",
    fetchedAt: new Date().toISOString(),
  };
}
