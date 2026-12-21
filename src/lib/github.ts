/**
 * GitHub data access layer (presentation-agnostic).
 *
 * - Public, unauthenticated endpoints only — no tokens ever ship to the browser.
 * - localStorage cache with TTL + in-flight de-duplication to respect rate limits.
 * - Every function resolves to a verified static fallback on failure.
 */
import { CANDIDATE_ALIASES, CONFIRMED_ALIASES, GITHUB_USER } from "@/config/identity";
import type { CommitRef, Project } from "@/data/contributions";

const API = "https://api.github.com";
const CAL_API = "https://github-contributions-api.jogruber.de/v4";
const TTL = 45 * 60 * 1000;
const CACHE_PREFIX = "karun:gh:v1:";

export type Source = "live" | "cache" | "snapshot";
export interface Result<T> {
  data: T;
  source: Source;
}

/* ───────── Types ───────── */
export interface GhProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  location: string | null;
  blog: string | null;
}
export interface GhRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  created_at: string;
  pushed_at: string;
}
export interface CalendarDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}
export interface Calendar {
  total: number;
  days: CalendarDay[];
}
export interface Footprint {
  commits: number;
  pullRequests: number;
  issues: number;
  recentCommits: CommitRef[];
}

/* ───────── Verified snapshot (fallback) ───────── */
export const SNAPSHOT_PROFILE: GhProfile = {
  login: GITHUB_USER,
  name: "K Arun",
  bio: "Passionate Developer",
  avatar_url: "https://avatars.githubusercontent.com/u/327463787?v=4",
  html_url: `https://github.com/${GITHUB_USER}`,
  public_repos: 2,
  followers: 0,
  following: 0,
  created_at: "2026-09-10T11:00:51Z",
  location: null,
  blog: null,
};
export const SNAPSHOT_REPOS: GhRepo[] = [
  {
    name: "Full-stack-web-development",
    html_url: `https://github.com/${GITHUB_USER}/Full-stack-web-development`,
    description: null,
    language: null,
    stargazers_count: 0,
    fork: false,
    created_at: "2026-09-10T11:05:11Z",
    pushed_at: "2026-09-10T11:05:12Z",
  },
  {
    name: GITHUB_USER,
    html_url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}`,
    description: "Profile README",
    language: null,
    stargazers_count: 0,
    fork: false,
    created_at: "2026-12-20T15:48:00Z",
    pushed_at: "2026-12-20T15:51:00Z",
  },
];
export const SNAPSHOT_FOOTPRINT: Footprint = {
  commits: 3,
  pullRequests: 0,
  issues: 0,
  recentCommits: [
    {
      sha: "86ca6169af1cc9fb19d96ab6d86a2039010937b1",
      message: "Revamp README with new banner and project details",
      date: "2026-12-20T15:55:58Z",
      url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}/commit/86ca6169af1cc9fb19d96ab6d86a2039010937b1`,
      author: GITHUB_USER,
    },
    {
      sha: "bb620d62258cbad293ea4c9b33d653f64a4c7309",
      message: "Revise README with personal and project details",
      date: "2026-12-20T15:51:47Z",
      url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}/commit/bb620d62258cbad293ea4c9b33d653f64a4c7309`,
      author: GITHUB_USER,
    },
    {
      sha: "3163e0d7f3d5f655bdb44a6da15c730eaf24acdb",
      message: "Create README.md with introductory content",
      date: "2026-12-20T15:48:49Z",
      url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}/commit/3163e0d7f3d5f655bdb44a6da15c730eaf24acdb`,
      author: GITHUB_USER,
    },
  ],
};

/* ───────── Cache + fetch plumbing ───────── */
const inflight = new Map<string, Promise<unknown>>();

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const { t, v } = JSON.parse(raw) as { t: number; v: T };
    return Date.now() - t < TTL ? v : null;
  } catch {
    return null;
  }
}
function writeCache(key: string, v: unknown) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ t: Date.now(), v }));
  } catch {
    /* storage unavailable — ignore */
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function cached<T>(key: string, load: () => Promise<T>, fallback: T): Promise<Result<T>> {
  const hit = readCache<T>(key);
  if (hit) return { data: hit, source: "cache" };
  if (!inflight.has(key)) {
    inflight.set(
      key,
      load()
        .then((v) => {
          writeCache(key, v);
          return { data: v, source: "live" as Source };
        })
        .catch(() => ({ data: fallback, source: "snapshot" as Source }))
        .finally(() => inflight.delete(key)),
    );
  }
  return inflight.get(key) as Promise<Result<T>>;
}

/* ───────── Public API ───────── */
export const getProfile = () =>
  cached("profile", () => fetchJson<GhProfile>(`${API}/users/${GITHUB_USER}`), SNAPSHOT_PROFILE);

export const getRepos = () =>
  cached(
    "repos",
    async () => {
      const r = await fetchJson<GhRepo[]>(`${API}/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`);
      return r.map(({ name, html_url, description, language, stargazers_count, fork, created_at, pushed_at }) => ({
        name,
        html_url,
        description,
        language,
        stargazers_count,
        fork,
        created_at,
        pushed_at,
      }));
    },
    SNAPSHOT_REPOS,
  );

interface SearchCommit {
  sha: string;
  html_url: string;
  commit: { message: string; author: { date: string } };
  author: { login: string } | null;
}

export const getFootprint = () =>
  cached<Footprint>(
    "footprint",
    async () => {
      const q = encodeURIComponent(`author:${GITHUB_USER}`);
      const [commits, prs, issues] = await Promise.all([
        fetchJson<{ total_count: number; items: SearchCommit[] }>(
          `${API}/search/commits?q=${q}&sort=author-date&order=desc&per_page=8`,
        ),
        fetchJson<{ total_count: number }>(`${API}/search/issues?q=${q}+is:pr&per_page=1`),
        fetchJson<{ total_count: number }>(`${API}/search/issues?q=${q}+is:issue&per_page=1`),
      ]);
      return {
        commits: commits.total_count,
        pullRequests: prs.total_count,
        issues: issues.total_count,
        recentCommits: commits.items.map((c) => ({
          sha: c.sha,
          message: c.commit.message.split("\n")[0],
          date: c.commit.author.date,
          url: c.html_url,
          author: c.author?.login ?? GITHUB_USER,
        })),
      };
    },
    SNAPSHOT_FOOTPRINT,
  );

export async function getCalendar(year: number | "last"): Promise<Result<Calendar | null>> {
  const key = `cal:${year}`;
  const r = await cached<Calendar | null>(
    key,
    async () => {
      const j = await fetchJson<{
        total: Record<string, number>;
        contributions: { date: string; count: number; level: number }[];
      }>(`${CAL_API}/${GITHUB_USER}?y=${year}`);
      return {
        total: Object.values(j.total).reduce((a, b) => a + b, 0),
        days: j.contributions.map((d) => ({ date: d.date, count: d.count, level: d.level as CalendarDay["level"] })),
      };
    },
    null,
  );
  return r;
}

/* ───────── Contribution verification ───────── */
export type ContributionStatus = "verified" | "candidate" | "declared" | "none";
export interface ContributionRecord {
  status: ContributionStatus;
  activity: CommitRef[];
  source: Source;
  /** logins whose commits are being shown */
  logins: string[];
}

const toRef = (c: { sha: string; html_url: string; commit: { message: string; author: { date: string } }; author: { login: string } | null }, login: string): CommitRef => ({
  sha: c.sha,
  message: c.commit.message.split("\n")[0],
  date: c.commit.author.date,
  url: c.html_url,
  author: c.author?.login ?? login,
});

async function commitsBy(owner: string, repo: string, login: string): Promise<CommitRef[]> {
  const r = await fetchJson<Parameters<typeof toRef>[0][]>(
    `${API}/repos/${owner}/${repo}/commits?author=${login}&per_page=30`,
  );
  return r.map((c) => toRef(c, login));
}

/**
 * Re-checks the public record for a project. Verified = commits by karun2707 or a
 * confirmed alias. Candidate = commits by an unconfirmed same-name account.
 */
export async function verifyProject(project: Project): Promise<ContributionRecord> {
  const confirmed = [GITHUB_USER, ...CONFIRMED_ALIASES];
  const candidates = (CANDIDATE_ALIASES[project.repo] ?? []).filter((l) => !CONFIRMED_ALIASES.includes(l));
  const snapshotActivity = project.contribution.staticActivity;

  const key = `verify:${project.repo}:${confirmed.join(",")}:${candidates.join(",")}`;
  const fallback: ContributionRecord = buildRecord(snapshotActivity, confirmed, "snapshot", project.contribution.declared);
  const res = await cached<CommitRef[]>(
    key,
    async () => {
      const lists = await Promise.all([...confirmed, ...candidates].map((l) => commitsBy(project.owner, project.repo, l)));
      return lists.flat().sort((a, b) => +new Date(b.date) - +new Date(a.date));
    },
    snapshotActivity,
  );
  return res.data === snapshotActivity ? fallback : buildRecord(res.data, confirmed, res.source, project.contribution.declared);
}

function buildRecord(activity: CommitRef[], confirmed: string[], source: Source, declared: boolean): ContributionRecord {
  const mine = activity.filter((c) => confirmed.includes(c.author));
  const cand = activity.filter((c) => !confirmed.includes(c.author));
  if (mine.length) return { status: "verified", activity: mine, source, logins: confirmed };
  if (cand.length) return { status: "candidate", activity: cand, source, logins: [...new Set(cand.map((c) => c.author))] };
  return { status: declared ? "declared" : "none", activity: [], source, logins: confirmed };
}
