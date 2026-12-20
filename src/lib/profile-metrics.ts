import type { ContributionDay } from "./types.ts";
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
