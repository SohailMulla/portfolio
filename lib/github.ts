/**
 * Live GitHub data for the portfolio.
 *
 * Everything here runs on the server, at build time and then on incremental
 * revalidation, so the browser never talks to GitHub and no token is shipped.
 * Public data only: an optional GITHUB_TOKEN env var only raises the rate limit.
 *
 * The contribution calendar is not in GitHub's REST API. Two tokenless sources
 * are tried in order: GitHub's own public contribution fragment (parsed into
 * our own grid) and a public JSON mirror of the same calendar. If both fail the
 * section hides itself rather than showing an empty box.
 */

const USER = "SohailMulla";
const SITE = "https://sohailmulla-portfolio.vercel.app";

/** How long a fetched payload stays fresh, in seconds. */
const REVALIDATE = 3 * 60 * 60;

const UA = `sohailmulla-portfolio/1.0 (+${SITE})`;

export type Day = { date: string; count: number; level: number };

export type Week = { days: (Day | null)[] };

export type MonthLabel = { label: string; index: number };

export type Contributions = {
  weeks: Week[];
  months: MonthLabel[];
  total: number;
  currentStreak: number;
  longestStreak: number;
  firstDate: string;
  lastDate: string;
};

export type Repo = {
  name: string;
  description: string;
  language: string | null;
  stars: number;
  url: string;
  pushedAt: string;
};

export type Language = { name: string; repos: number; pct: number };

export type GitHubActivity = {
  contributions: Contributions | null;
  repos: Repo[];
  languages: Language[];
  totalStars: number;
  publicRepos: number;
  fetchedAt: string;
};

/* ── date helpers (UTC, so the server's zone never shifts a day) ─────────── */

const DAY_MS = 86_400_000;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toUTC(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** GitHub's own quartiles: 1-2, 3-5, 6-9, 10+. */
function levelFor(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

/* ── contributions: GitHub's public calendar fragment ────────────────────── */

function parseContributionHtml(html: string): Day[] | null {
  const counts = new Map<string, number>();

  // <tool-tip for="contribution-day-component-12-3" …>3 contributions on March 4th.</tool-tip>
  for (const match of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const text = match[2];
    const count = /^no contributions/i.test(text.trim()) ? 0 : parseInt(text, 10);
    if (Number.isFinite(count)) counts.set(match[1], count);
  }

  const days: Day[] = [];
  for (const cell of html.matchAll(/<td\b[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
    const tag = cell[0];
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (!date || !id) continue;
    const rawLevel = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? "0");
    const count = counts.get(id) ?? 0;
    days.push({
      date,
      count,
      level: Number.isFinite(rawLevel) ? rawLevel : levelFor(count),
    });
  }

  return days.length > 0 ? days.sort((a, b) => toUTC(a.date) - toUTC(b.date)) : null;
}

async function fetchContributionsFromGitHub(): Promise<Day[] | null> {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { "User-Agent": UA, Accept: "text/html" },
    next: { revalidate: REVALIDATE },
  });
  // Throwing (rather than returning null) lets Next keep serving the last good
  // cached copy when a background revalidation fails.
  if (!res.ok) throw new Error(`GitHub contributions responded ${res.status}`);
  return parseContributionHtml(await res.text());
}

/* ── contributions: public JSON mirror, used only if the fragment fails ──── */

type MirrorPayload = {
  contributions?: Record<string, number>;
  total?: Record<string, number>;
};

async function fetchContributionsFromMirror(): Promise<Day[] | null> {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`Contribution mirror responded ${res.status}`);
  const payload = (await res.json()) as MirrorPayload;
  const map = payload.contributions;
  if (!map) return null;
  const days = Object.entries(map)
    .map(([date, count]) => ({ date, count, level: levelFor(count) }))
    .sort((a, b) => toUTC(a.date) - toUTC(b.date));
  return days.length > 0 ? days : null;
}

/* ── assemble the grid: weeks, months, streaks, total ────────────────────── */

function buildContributions(days: Day[]): Contributions {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const first = toUTC(days[0].date);
  const last = toUTC(days[days.length - 1].date);

  // Grid columns are weeks starting on Sunday, as on github.com.
  const start = first - new Date(first).getUTCDay() * DAY_MS;
  const weeks: Week[] = [];
  const months: MonthLabel[] = [];
  let lastMonth = -1;

  for (let cursor = start, index = 0; cursor <= last; cursor += 7 * DAY_MS, index += 1) {
    const week: (Day | null)[] = [];
    for (let offset = 0; offset < 7; offset += 1) {
      const stamp = cursor + offset * DAY_MS;
      if (stamp < first || stamp > last) {
        week.push(null);
        continue;
      }
      const date = fromUTC(stamp);
      const day = byDate.get(date) ?? { date, count: 0, level: 0 };
      week.push(day);
      if (offset === 0 || index === 0) {
        const month = new Date(stamp).getUTCMonth();
        if (month !== lastMonth) {
          lastMonth = month;
          months.push({ label: MONTHS[month], index });
        }
      }
    }
    weeks.push({ days: week });
  }

  const total = days.reduce((sum, day) => sum + day.count, 0);

  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }

  // A streak that is alive today counts up to today; if today is still empty it
  // counts up to yesterday, which is how GitHub reads it too.
  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      current += 1;
      continue;
    }
    if (i === days.length - 1) continue; // today not committed yet
    break;
  }

  return {
    weeks,
    months,
    total,
    currentStreak: current,
    longestStreak: longest,
    firstDate: days[0].date,
    lastDate: days[days.length - 1].date,
  };
}

/* ── repositories ────────────────────────────────────────────────────────── */

type ApiRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

async function fetchRepos(): Promise<ApiRepo[]> {
  const headers: Record<string, string> = {
    "User-Agent": UA,
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(
    `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&direction=desc`,
    { headers, next: { revalidate: REVALIDATE } },
  );
  if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
  const payload = (await res.json()) as ApiRepo[];
  return payload.filter((repo) => !repo.fork);
}

function toRepo(repo: ApiRepo): Repo {
  return {
    name: repo.name,
    description: repo.description?.trim() || "No description yet.",
    language: repo.language,
    stars: repo.stargazers_count,
    url: repo.html_url,
    pushedAt: repo.pushed_at,
  };
}

function buildLanguages(repos: ApiRepo[]): Language[] {
  const tally = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    tally.set(repo.language, (tally.get(repo.language) ?? 0) + 1);
  }
  const counted = repos.filter((repo) => repo.language).length || 1;
  return [...tally.entries()]
    .map(([name, count]) => ({
      name,
      repos: count,
      pct: Math.round((count / counted) * 1000) / 10,
    }))
    .sort((a, b) => b.repos - a.repos || a.name.localeCompare(b.name))
    .slice(0, 6);
}

/* ── public entry point ──────────────────────────────────────────────────── */

export async function getGitHubActivity(): Promise<GitHubActivity | null> {
  const [contributionDays, repos] = await Promise.all([
    (async () => {
      try {
        return (await fetchContributionsFromGitHub()) ?? (await fetchContributionsFromMirror());
      } catch {
        try {
          return await fetchContributionsFromMirror();
        } catch {
          return null;
        }
      }
    })(),
    fetchRepos().catch(() => null),
  ]);

  if (!contributionDays && !repos) return null;

  const own = repos ?? [];
  // Totals count every public repo, archived ones included, because that is what
  // his profile shows. The list and the language split only look at active repos:
  // archived coursework from 2022 says nothing about what he works in now.
  const active = own.filter((repo) => !repo.archived);
  const listed = active.filter((repo) => repo.name.toLowerCase() !== USER.toLowerCase());
  return {
    contributions: contributionDays ? buildContributions(contributionDays) : null,
    repos: listed.slice(0, 6).map(toRepo),
    languages: buildLanguages(active),
    totalStars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    publicRepos: own.length,
    fetchedAt: new Date().toISOString(),
  };
}
