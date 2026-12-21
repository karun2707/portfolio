import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, GitCommitHorizontal, GitPullRequest, Star } from "lucide-react";
import { GITHUB_URL, GITHUB_USER, SNAPSHOT_DATE } from "@/config/identity";
import { useCalendar, useFootprint, useProfile, useRepos } from "@/hooks/useGithub";
import type { CalendarDay } from "@/lib/github";
import { heat } from "@/theme/tokens";
import { cn } from "@/utils/cn";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 30;
const TOP = 20;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const longDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Build an empty 53-week grid ending today for the unavailable-calendar state. */
function emptyYear(): CalendarDay[] {
  const out: CalendarDay[] = [];
  const end = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    out.push({ date: d.toISOString().slice(0, 10), count: 0, level: 0 });
  }
  return out;
}

function Heatmap({ days, loading, unavailable }: { days: CalendarDay[]; loading: boolean; unavailable: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; d: CalendarDay } | null>(null);

  const { cells, weeks, months } = useMemo(() => {
    const first = days.length ? new Date(days[0].date + "T00:00:00").getDay() : 0;
    const cells = days.map((d, i) => ({ d, col: Math.floor((i + first) / 7), row: (i + first) % 7 }));
    const weeks = (cells.at(-1)?.col ?? 0) + 1;
    const months: { label: string; col: number }[] = [];
    let last = -1;
    cells.forEach(({ d, col, row }) => {
      const m = new Date(d.date + "T00:00:00").getMonth();
      if (m !== last && row <= 3) {
        // avoid label collisions
        if (!months.length || col - months[months.length - 1].col >= 3) months.push({ label: MONTHS[m], col });
        last = m;
      }
    });
    return { cells, weeks, months };
  }, [days]);

  const width = LEFT + weeks * STEP;
  const height = TOP + 7 * STEP;
  const active = days.filter((d) => d.count > 0).length;

  return (
    <div className="relative">
      <div ref={wrap} className="scroll-x-hide relative overflow-x-auto pb-2" onPointerLeave={() => setTip(null)}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className={cn("min-w-[640px] transition-opacity duration-500", loading ? "opacity-40" : "opacity-100")}
          role="img"
          aria-label={unavailable ? "Contribution calendar currently unavailable" : `Contribution calendar: ${active} active days`}
        >
          {months.map((m) => (
            <text key={m.label + m.col} x={LEFT + m.col * STEP} y={11} fill="#5c606b" style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
              {m.label}
            </text>
          ))}
          {["Mon", "Wed", "Fri"].map((l, i) => (
            <text key={l} x={0} y={TOP + (i * 2 + 1) * STEP + 9} fill="#5c606b" style={{ fontFamily: "var(--font-mono)", fontSize: 9 }}>
              {l}
            </text>
          ))}
          {cells.map(({ d, col, row }) => (
            <rect
              key={d.date}
              x={LEFT + col * STEP}
              y={TOP + row * STEP}
              width={CELL}
              height={CELL}
              rx={2.5}
              fill={heat[d.level]}
              stroke={d.level === 0 ? "rgba(255,255,255,0.04)" : "none"}
              className="transition-[opacity] hover:opacity-100"
              style={{ opacity: tip && tip.d.date !== d.date ? 0.85 : 1 }}
              onPointerEnter={(e) => {
                const r = wrap.current!.getBoundingClientRect();
                const b = (e.target as SVGRectElement).getBoundingClientRect();
                setTip({ x: b.left - r.left + wrap.current!.scrollLeft + CELL / 2, y: b.top - r.top, d });
              }}
            />
          ))}
        </svg>
        {tip && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-line-strong bg-ink px-3 py-2 shadow-2xl"
            style={{ left: tip.x, top: tip.y }}
          >
            <p className="text-[0.82rem] font-medium">
              {tip.d.count === 0 ? "No contributions" : `${tip.d.count} contribution${tip.d.count === 1 ? "" : "s"}`}
            </p>
            <p className="font-mono text-[0.68rem] text-mute">{longDate(tip.d.date)}</p>
          </div>
        )}
      </div>
      {unavailable && (
        <p className="absolute inset-0 grid place-items-center text-center font-mono text-[0.75rem] text-mute">
          <span className="rounded-lg border border-line bg-ink/90 px-4 py-3">
            Live calendar unavailable right now — showing verified totals only.
          </span>
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[0.68rem] text-dim">
        <span>{unavailable ? "—" : `${active} active day${active === 1 ? "" : "s"}`}</span>
        <span className="flex items-center gap-1.5">
          Less
          {heat.map((c, i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c, boxShadow: i === 0 ? "inset 0 0 0 1px rgba(255,255,255,0.05)" : undefined }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

function Stat({ label, value, loading }: { label: string; value: string | number; loading?: boolean }) {
  return (
    <div className="bg-ink p-5 sm:p-6">
      <p className="mono-label">{label}</p>
      <p className={cn("mt-3 text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums", loading && "opacity-50")}>{value}</p>
    </div>
  );
}

export default function GithubActivity() {
  const profile = useProfile();
  const repos = useRepos();
  const foot = useFootprint();
  const [year, setYear] = useState<number | "last">("last");
  const cal = useCalendar(year);

  const created = new Date(profile.data.created_at).getFullYear();
  const thisYear = new Date().getFullYear();
  const years = ["last" as const, ...Array.from({ length: Math.max(1, thisYear - created + 1) }, (_, i) => thisYear - i)];

  const unavailable = !cal.loading && !cal.data;
  const days = cal.data?.days ?? emptyYear();
  const live = [profile.source, foot.source].some((s) => s !== "snapshot");

  return (
    <section id="github" className="relative border-t border-line py-28 sm:py-40" aria-label="GitHub activity">
      <div className="container-x">
        <SectionHeader
          index="04"
          eyebrow="GitHub"
          lines={["The Live", "Footprint."]}
          subtitle="Pulled from GitHub's public API every visit. If it can't be reached, a verified snapshot takes over — nothing here is estimated."
        />

        <Reveal className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:mt-24 lg:grid-cols-6">
          <Stat label="Public repos" value={profile.data.public_repos} loading={profile.loading} />
          <Stat label="Public commits" value={foot.data.commits} loading={foot.loading} />
          <Stat label="Pull requests" value={foot.data.pullRequests} loading={foot.loading} />
          <Stat label="Issues" value={foot.data.issues} loading={foot.loading} />
          <Stat label="Followers" value={profile.data.followers} loading={profile.loading} />
          <Stat label={year === "last" ? "Last 12 months" : String(year)} value={cal.data?.total ?? "—"} loading={cal.loading} />
        </Reveal>
        <p className="mt-3 font-mono text-[0.7rem] text-dim">
          {live ? "● Live data · cached up to 45 min" : `○ Verified snapshot · ${SNAPSHOT_DATE}`} · counts are authored by @{GITHUB_USER} only — contributions
          made under other accounts are not included.
        </p>

        {/* heatmap */}
        <Reveal className="mt-14 rounded-[1.5rem] border border-line bg-surface/50 p-5 sm:p-8" delay={0.05}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-medium tracking-tight">Contribution calendar</h3>
              <p className="text-sm text-mute">Hover a day for details.</p>
            </div>
            <div role="group" aria-label="Select year" className="flex flex-wrap gap-1.5">
              {years.map((y) => (
                <button
                  key={y}
                  onClick={() => setYear(y)}
                  aria-pressed={year === y}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 font-mono text-[0.72rem] transition-colors",
                    year === y ? "border-accent/60 bg-accent/10 text-fg" : "border-line text-mute hover:border-line-strong hover:text-fg",
                  )}
                >
                  {y === "last" ? "Last 12 mo" : y}
                </button>
              ))}
            </div>
          </div>
          <Heatmap days={days} loading={cal.loading} unavailable={unavailable} />
        </Reveal>

        {/* recent commits + repositories */}
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
          <Reveal className="min-w-0 rounded-[1.5rem] border border-line p-5 sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-medium tracking-tight">
                <GitCommitHorizontal size={18} className="text-accent" /> Recent commits
              </h3>
              <span className="mono-label">by @{GITHUB_USER}</span>
            </div>
            <ul className="divide-y divide-line">
              {foot.data.recentCommits.length === 0 && <li className="py-3 text-sm text-mute">No public commits found.</li>}
              {foot.data.recentCommits.map((c) => (
                <li key={c.sha}>
                  <a href={c.url} target="_blank" rel="noreferrer noopener" className="group flex items-start justify-between gap-4 py-3.5">
                    <span className="min-w-0">
                      <span className="block truncate text-[0.92rem] text-silver transition-colors group-hover:text-fg">{c.message}</span>
                      <span className="font-mono text-[0.68rem] text-dim">
                        {c.sha.slice(0, 7)} · {shortDate(c.date)}
                      </span>
                    </span>
                    <ArrowUpRight size={15} className="mt-1 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="min-w-0 rounded-[1.5rem] border border-line p-5 sm:p-8" delay={0.08}>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-medium tracking-tight">
                <GitPullRequest size={18} className="text-accent" /> Public repositories
              </h3>
              <span className="mono-label">{repos.data.length} total</span>
            </div>
            <ul className="divide-y divide-line">
              {repos.data.map((r) => (
                <li key={r.name}>
                  <a href={r.html_url} target="_blank" rel="noreferrer noopener" className="group flex items-start justify-between gap-4 py-3.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[0.9rem] text-silver transition-colors group-hover:text-fg">
                        {GITHUB_USER}/{r.name}
                      </span>
                      <span className="block truncate text-[0.8rem] text-dim">
                        {r.description ?? "No description"} · created {shortDate(r.created_at)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 font-mono text-[0.72rem] text-dim">
                      {r.language && <span>{r.language}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Star size={12} /> {r.stargazers_count}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-md text-mute">
            The profile is young and honest about it. The record above is exactly what GitHub reports today — and it updates itself.
          </p>
          <Button href={GITHUB_URL} external>
            Open GitHub profile
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
