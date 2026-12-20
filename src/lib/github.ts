import {
  buildSampleProfile,
  computeContributionStats,
  getLanguageColor,
} from "./sample-profile.ts";
import type { ContributionDay, LanguageStat, ProfileData, RepoStat } from "./types.ts";
import { safeUrl, sanitizeUsername } from "./utils.ts";

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

type CacheEntry = {
  data: ProfileData;
  expiresAt: number;
};

const globalCache = globalThis as typeof globalThis & {
  __gitfacesProfileCache?: Map<string, CacheEntry>;
};

const memoryCache =
  globalCache.__gitfacesProfileCache ?? new Map<string, CacheEntry>();
globalCache.__gitfacesProfileCache = memoryCache;

export class GithubApiError extends Error {
  status: number;
  code: "NOT_FOUND" | "RATE_LIMIT" | "INVALID_USERNAME" | "UPSTREAM";

  constructor(
    message: string,
    status: number,
    code: "NOT_FOUND" | "RATE_LIMIT" | "INVALID_USERNAME" | "UPSTREAM",
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function getHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "git-faces-app",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function generateEstimatedDays(
  login: string,
  repos: RepoStat[],
  publicRepos: number,
): ContributionDay[] {
  const today = new Date();
  const counts = new Map<string, number>();

  for (const repo of repos) {
    if (!repo.updatedAt) continue;
    const key = repo.updatedAt.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + Math.min(8, Math.max(2, Math.round(repo.stars / 15) + 2)));
  }

  let hash = 2166136261;
  for (let i = 0; i < login.length; i++) {
    hash ^= login.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rand = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 1000) / 1000;
  };

  const intensity = Math.min(1, Math.max(0.18, publicRepos / 28));
  const days: ContributionDay[] = [];

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    let count = counts.get(key) ?? 0;
    if (count === 0 && publicRepos > 0 && rand() < intensity * 0.62) {
      count = Math.floor(rand() * 5) + 1;
    }
    days.push({ date: key, count });
  }
  return days;
}

function aggregateLanguagesFromRepos(repos: RepoStat[]): LanguageStat[] {
  const weights = new Map<string, number>();
  for (const r of repos) {
    if (!r.language) continue;
    weights.set(r.language, (weights.get(r.language) ?? 0) + (r.isFork ? 0.5 : 1));
  }
  const entries = Array.from(weights.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const sum = entries.reduce((acc, [, v]) => acc + v, 0);
  if (sum === 0) return [];
  return entries.map(([name, val]) => ({
    name,
    percent: Math.max(1, Math.round((val / sum) * 100)),
    color: getLanguageColor(name),
  }));
}

async function fetchGraphQLContributions(login: string, headers: HeadersInit) {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return null;

  const query = `
    query($login: String!) {
      user(login: $login) {
        pinnedItems(first: 6, types: [REPOSITORY]) {
          nodes {
            ... on Repository {
              name
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables: { login } }),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const user = json?.data?.user;
    if (!user) return null;

    const cc = user.contributionsCollection;
    const days: ContributionDay[] = [];
    for (const week of cc?.contributionCalendar?.weeks ?? []) {
      for (const day of week.contributionDays ?? []) {
        days.push({
          date: String(day.date),
          count: Number(day.contributionCount ?? 0),
        });
      }
    }
    const pinned: string[] = (user.pinnedItems?.nodes ?? [])
      .map((n: { name?: string }) => n?.name)
      .filter(Boolean);

    return {
      total: Number(cc?.contributionCalendar?.totalContributions ?? 0),
      commits: Number(cc?.totalCommitContributions ?? 0),
      prs: Number(cc?.totalPullRequestContributions ?? 0),
      issues: Number(cc?.totalIssueContributions ?? 0),
      days,
      pinned,
    };
  } catch {
    return null;
  }
}

async function fetchProfileReadme(login: string, headers: HeadersInit): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(login)}/${encodeURIComponent(login)}/readme`,
      { headers, next: { revalidate: 3600 } },
    );
    if (!res.ok) return undefined;
    const json = (await res.json()) as { content?: string; encoding?: string };
    if (json.content && json.encoding === "base64") {
      return Buffer.from(json.content, "base64").toString("utf8").slice(0, 8000);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

async function fetchTopRepoLanguages(
  login: string,
  repos: RepoStat[],
  headers: HeadersInit,
): Promise<LanguageStat[] | null> {
  const candidates = repos.filter((r) => !r.isFork).slice(0, 5);
  if (candidates.length === 0) return null;

  try {
    const results = await Promise.all(
      candidates.map(async (repo) => {
        const res = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(login)}/${encodeURIComponent(repo.name)}/languages`,
          { headers, next: { revalidate: 3600 } },
        );
        if (!res.ok) return {};
        return (await res.json()) as Record<string, number>;
      }),
    );

    const totals = new Map<string, number>();
    for (const langMap of results) {
      for (const [lang, bytes] of Object.entries(langMap)) {
        if (typeof bytes === "number" && bytes > 0) {
          totals.set(lang, (totals.get(lang) ?? 0) + bytes);
        }
      }
    }

    const sorted = Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const totalBytes = sorted.reduce((acc, [, b]) => acc + b, 0);
    if (totalBytes === 0) return null;

    return sorted.map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.max(1, Math.round((bytes / totalBytes) * 100)),
      color: getLanguageColor(name),
    }));
  } catch {
    return null;
  }
}

export async function getGithubProfile(
  rawUsername: string,
  options?: { allowSampleFallback?: boolean },
): Promise<ProfileData> {
  const login = sanitizeUsername(rawUsername);
  if (!login) {
    throw new GithubApiError(
      "Enter a valid GitHub username (letters, numbers, and hyphens).",
      400,
      "INVALID_USERNAME",
    );
  }

  const key = login.toLowerCase();
  const cached = memoryCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.data, source: "cache" };
  }

  const headers = getHeaders();

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(login)}/repos?per_page=100&sort=pushed`,
        { headers, next: { revalidate: 3600 } },
      ),
    ]);

    if (userRes.status === 404) {
      throw new GithubApiError(
        `We couldn't find GitHub user "@${login}". Check the spelling and try again.`,
        404,
        "NOT_FOUND",
      );
    }

    if (userRes.status === 403 || userRes.status === 429) {
      const remaining = userRes.headers.get("x-ratelimit-remaining");
      if (remaining === "0" || userRes.status === 429) {
        if (options?.allowSampleFallback) {
          return buildSampleProfile(login);
        }
        throw new GithubApiError(
          "GitHub rate limit reached. Add GITHUB_TOKEN in .env for 5,000 requests/hour, or try again shortly.",
          429,
          "RATE_LIMIT",
        );
      }
    }

    if (!userRes.ok) {
      throw new GithubApiError(
        `GitHub returned status ${userRes.status}. Please try again.`,
        userRes.status,
        "UPSTREAM",
      );
    }

    const userJson = (await userRes.json()) as Record<string, unknown>;
    const reposJson = reposRes.ok
      ? ((await reposRes.json()) as Record<string, unknown>[])
      : [];

    const repos: RepoStat[] = (Array.isArray(reposJson) ? reposJson : [])
      .map((r) => ({
        name: String(r.name ?? ""),
        description: r.description ? String(r.description) : undefined,
        language: r.language ? String(r.language) : undefined,
        stars: Number(r.stargazers_count ?? 0),
        forks: Number(r.forks_count ?? 0),
        url: String(r.html_url ?? `https://github.com/${login}/${r.name ?? ""}`),
        homepage: safeUrl(r.homepage ? String(r.homepage) : undefined) || undefined,
        updatedAt: String(r.pushed_at ?? r.updated_at ?? ""),
        topics: Array.isArray(r.topics) ? r.topics.map(String).slice(0, 6) : [],
        isFork: Boolean(r.fork),
      }))
      .sort((a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt));

    const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
    const hasToken = Boolean(process.env.GITHUB_TOKEN?.trim());

    const [gql, currentReadme, byteLanguages] = await Promise.all([
      fetchGraphQLContributions(login, headers),
      fetchProfileReadme(login, {Accept:"application/vnd.github+json","User-Agent":"git-faces-app"}),
      hasToken ? fetchTopRepoLanguages(login, repos, headers) : Promise.resolve(null),
    ]);

    const languages =
      byteLanguages && byteLanguages.length > 0
        ? byteLanguages
        : aggregateLanguagesFromRepos(repos);

    const days =
      gql && gql.days.length > 0
        ? gql.days
        : generateEstimatedDays(login, repos, Number(userJson.public_repos ?? 0));
    const computed = computeContributionStats(days);

    const profile: ProfileData = {
      login: String(userJson.login ?? login),
      name: String(userJson.name || userJson.login || login),
      avatarUrl: String(
        userJson.avatar_url ?? "https://avatars.githubusercontent.com/u/9919?v=4",
      ),
      bio: userJson.bio ? String(userJson.bio) : undefined,
      location: userJson.location ? String(userJson.location) : undefined,
      company: userJson.company ? String(userJson.company) : undefined,
      blog: safeUrl(userJson.blog ? String(userJson.blog) : undefined) || undefined,
      createdAt: userJson.created_at ? String(userJson.created_at) : undefined,
      followers: Number(userJson.followers ?? 0),
      following: Number(userJson.following ?? 0),
      publicRepos: Number(userJson.public_repos ?? repos.length),
      totalStars,
      contributions: {
        total: gql?.total ?? computed.total,
        days,
        commits: gql?.commits ?? Math.round(computed.total * 0.78),
        prs: gql?.prs ?? Math.round(computed.total * 0.14),
        issues: gql?.issues ?? Math.round(computed.total * 0.08),
        currentStreak: computed.currentStreak,
        bestStreak: computed.bestStreak,
        activeDays: computed.activeDays,
        busiestDay: computed.busiestDay,
        estimated: !gql,
      },
      languages,
      repos: repos.slice(0, 12),
      pinned:
        gql?.pinned && gql.pinned.length > 0
          ? gql.pinned
          : repos
              .filter((r) => !r.isFork)
              .slice(0, 4)
              .map((r) => r.name),
      currentReadme,
      weather: userJson.location
        ? {
            city: String(userJson.location).split(",")[0].trim(),
            tempC: 21,
            condition: "Clear",
          }
        : undefined,
      source: "live",
      fetchedAt: new Date().toISOString(),
    };

    memoryCache.set(key, {
      data: profile,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return profile;
  } catch (err) {
    if (err instanceof GithubApiError) throw err;
    if (options?.allowSampleFallback) {
      return buildSampleProfile(login);
    }
    throw new GithubApiError(
      "Could not reach GitHub right now. Check your connection and try again.",
      502,
      "UPSTREAM",
    );
  }
}
