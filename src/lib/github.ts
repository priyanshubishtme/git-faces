import { publicCalendar } from "./calendar.ts";
import {
  computeContributionStats,
  getLanguageColor,
} from "./profile-metrics.ts";
import type {
  ContributionDay,
  LanguageStat,
  ProfileData,
  RepoStat,
} from "./types.ts";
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

function checkRateLimit(res: Response) {
  if (
    res.status === 429 ||
    (res.status === 403 &&
      (res.headers.get("x-ratelimit-remaining") === "0" ||
        Boolean(res.headers.get("retry-after"))))
  ) {
    throw new GithubApiError(
      "GitHub limit reached, try later.",
      429,
      "RATE_LIMIT",
    );
  }
}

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

// Count only complete public search results, without account credentials.
async function publicCommits(login:string){
 try {
  const today=new Date();
  const from=new Date(today.getTime()-29*86400000).toISOString().slice(0,10);
  const query="author:"+login+" author-date:"+from+".."+today.toISOString().slice(0,10);
  const r=await fetch("https://api.github.com/search/commits?per_page=1&q="+encodeURIComponent(query),{
   headers:{Accept:"application/vnd.github+json","User-Agent":"git-faces-app"},
   signal:AbortSignal.timeout(3500),next:{revalidate:3600}
  });
  if(!r.ok)return;
  const body=await r.json();
  if(body.incomplete_results===false&&Number.isSafeInteger(body.total_count)&&body.total_count>=0)return body.total_count as number;
 } catch { /* Rate limits and timeouts leave this optional metric unavailable. */ }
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

function aggregateLanguagesFromRepos(repos: RepoStat[]): LanguageStat[] {
  const weights = new Map<string, number>();
  for (const r of repos) {
    if (!r.language) continue;
    weights.set(r.language, (weights.get(r.language) ?? 0) + 1);
  }
  const entries = Array.from(weights.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const sum = [...weights.values()].reduce((a, b) => a + b, 0);
  if (sum === 0) return [];
  return entries.map(([name, val]) => ({
    name,
    percent: Math.round((val * 1000) / sum) / 10,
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
    if (!user?.contributionsCollection?.contributionCalendar || json.errors)
      return null;
    if (
      ![
        "totalCommitContributions",
        "totalPullRequestContributions",
        "totalIssueContributions",
      ].every((k) => Number.isInteger(user.contributionsCollection[k]))
    )
      return null;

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

async function fetchProfileReadme(
  login: string,
  headers: HeadersInit,
): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(login)}/${encodeURIComponent(login)}/readme`,
      { headers, next: { revalidate: 3600 } },
    );
    if (!res.ok) return undefined;
    const json = (await res.json()) as { content?: string; encoding?: string };
    if (json.content && json.encoding === "base64") {
      return Buffer.from(json.content, "base64")
        .toString("utf8")
        .slice(0, 8000);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

const requests = new Map<string, Promise<ProfileData>>();
export function getGithubProfile(raw: string) {
  const key = sanitizeUsername(raw).toLowerCase();
  if (!requests.has(key))
    requests.set(
      key,
      loadProfile(key).finally(() => requests.delete(key)),
    );
  return requests.get(key)!;
}
async function loadProfile(rawUsername: string): Promise<ProfileData> {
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

    checkRateLimit(userRes);
    checkRateLimit(reposRes);

    if (userRes.status === 404) {
      throw new GithubApiError(
        `We couldn't find GitHub user "@${login}". Check the spelling and try again.`,
        404,
        "NOT_FOUND",
      );
    }

    if (userRes.status === 403) {
      throw new GithubApiError(
        "GitHub limit reached, try later.",
        429,
        "RATE_LIMIT",
      );
    }

    if (!userRes.ok) {
      throw new GithubApiError(
        `GitHub returned status ${userRes.status}. Please try again.`,
        userRes.status,
        "UPSTREAM",
      );
    }

    const userJson = (await userRes.json()) as Record<string, unknown>;
    if (reposRes.status === 403) {
      throw new GithubApiError(
        "GitHub limit reached, try later.",
        429,
        "RATE_LIMIT",
      );
    }
    if (!reposRes.ok) throw Error("Repository data unavailable");
    const reposJson = (await reposRes.json()) as Record<string, unknown>[];
    for (
      let page = 2;
      reposJson.length < Number(userJson.public_repos);
      page++
    ) {
      const response = await fetch(
        "https://api.github.com/users/" +
          encodeURIComponent(login) +
          "/repos?per_page=100&sort=pushed&page=" +
          page,
        { headers, next: { revalidate: 3600 } },
      );
      checkRateLimit(response);
      if (response.status === 403) {
        throw new GithubApiError(
          "GitHub limit reached, try later.",
          429,
          "RATE_LIMIT",
        );
      }
      if (!response.ok) throw Error("Incomplete repository list");
      const batch = await response.json();
      if (!batch.length) throw Error("Repository count changed");
      reposJson.push(...batch);
    }
    if (new Set(reposJson.map((r) => r.id)).size !== reposJson.length)
      throw Error("Repository list changed");
    const repos: RepoStat[] = (Array.isArray(reposJson) ? reposJson : [])
      .map((r) => ({
        name: String(r.name ?? ""),
        description: r.description ? String(r.description) : undefined,
        language: r.language ? String(r.language) : undefined,
        stars: Number(r.stargazers_count ?? 0),
        forks: Number(r.forks_count ?? 0),
        url: String(
          r.html_url ?? `https://github.com/${login}/${r.name ?? ""}`,
        ),
        homepage:
          safeUrl(r.homepage ? String(r.homepage) : undefined) || undefined,
        updatedAt: String(r.pushed_at ?? r.updated_at ?? ""),
        topics: Array.isArray(r.topics) ? r.topics.map(String).slice(0, 6) : [],
        isFork: Boolean(r.fork),
      }))
      .sort(
        (a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt),
      );

    const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
    const [gql, currentReadme,publicCommits30] = await Promise.all([
      fetchGraphQLContributions(login, headers),
      fetchProfileReadme(login, {
        Accept: "application/vnd.github+json",
        "User-Agent": "git-faces-app",
      }),
      process.env.GITHUB_TOKEN?.trim()?undefined:publicCommits(login),
    ]);
    const languages = aggregateLanguagesFromRepos(repos);
    const days = gql?.days.length ? gql.days : await publicCalendar(login);
    const computed = computeContributionStats(days);

    if (gql && gql.total !== computed.total)
      throw Error("Inconsistent contribution counts");
    const profile: ProfileData = {
      login: String(userJson.login ?? login),
      name: String(userJson.name || userJson.login || login),
      avatarUrl: String(
        userJson.avatar_url ??
          "https://avatars.githubusercontent.com/u/9919?v=4",
      ),
      bio: userJson.bio ? String(userJson.bio) : undefined,
      location: userJson.location ? String(userJson.location) : undefined,
      company: userJson.company ? String(userJson.company) : undefined,
      blog:
        safeUrl(userJson.blog ? String(userJson.blog) : undefined) || undefined,
      createdAt: userJson.created_at ? String(userJson.created_at) : undefined,
      followers: Number(userJson.followers ?? 0),
      following: Number(userJson.following ?? 0),
      publicRepos: Number(userJson.public_repos ?? repos.length),
      totalStars,
      contributions: {
        total: gql?.total ?? computed.total,
        days,
        ...(publicCommits30!==undefined?{publicCommits30}:{}),
        ...(gql
          ? { commits: gql.commits, prs: gql.prs, issues: gql.issues }
          : {}),
        currentStreak: computed.currentStreak,
        bestStreak: computed.bestStreak,
        activeDays: computed.activeDays,
        busiestDay: computed.busiestDay,
      },
      languages,
      repos,
      pinned: gql?.pinned ?? [],
      currentReadme,
      source: "live",
      fetchedAt: new Date().toISOString(),
    };

    if (!memoryCache.has(key) && memoryCache.size >= 64) {
      memoryCache.delete(memoryCache.keys().next().value!);
    }
    memoryCache.set(key, {
      data: profile,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return profile;
  } catch (err) {
    if (err instanceof GithubApiError) throw err;
    if (
      err instanceof Error &&
      ((err as Error & { status?: number }).status === 429 ||
        /limit reached|rate limit/i.test(err.message))
    ) {
      throw new GithubApiError(
        "GitHub limit reached, try later.",
        429,
        "RATE_LIMIT",
      );
    }

    throw new GithubApiError(
      "Could not reach GitHub right now. Check your connection and try again.",
      502,
      "UPSTREAM",
    );
  }
}
