import type { ContributionDay } from "./types.ts";

export function parseCalendar(html: string): ContributionDay[] {
  const cells = new Map<string, string>();
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = tag.match(/\sid="([^"]+)"/)?.[1];
    if (date && id) cells.set(id, date);
  }
  const days: ContributionDay[] = [];
  for (const [, id, amount] of html.matchAll(
    /<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g,
  )) {
    const date = cells.get(id);
    if (!date) continue;
    days.push({
      date,
      count: amount === "No" ? 0 : Number(amount.replaceAll(",", "")),
    });
    cells.delete(id);
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (
    cells.size ||
    days.length < 365 ||
    days.length > 371 ||
    days.some(
      (d, i) =>
        !Number.isSafeInteger(d.count) ||
        (i > 0 &&
          Date.parse(d.date) - Date.parse(days[i - 1].date) !== 86400000),
    )
  )
    throw Error("Incomplete GitHub contribution calendar");
  return days;
}

export async function publicCalendar(login: string) {
  const res = await fetch(
    "https://github.com/users/" + encodeURIComponent(login) + "/contributions",
    {
      headers: { "Accept-Language": "en-US", "User-Agent": "GitFaces" },
      signal: AbortSignal.timeout(15000),
    },
  );
  if (res.status === 403 || res.status === 429) {
    const err = new Error("GitHub limit reached, try later.") as Error & {
      status?: number;
    };
    err.status = 429;
    throw err;
  }
  if (!res.ok) throw Error("GitHub calendar unavailable");
  return parseCalendar(await res.text());
}
