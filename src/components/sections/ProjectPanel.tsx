import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import { GITHUB_USER } from "@/config/identity";
import { aliasCommitsUrl, type Project } from "@/data/contributions";
import type { ContributionRecord, ContributionStatus } from "@/lib/github";
import { useReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/utils/cn";
import Reveal from "@/components/ui/Reveal";
import SplitHeading from "@/components/ui/SplitHeading";
import ProjectArt from "./ProjectArt";

const STATUS: Record<ContributionStatus, { label: string; dot: string; tone: string }> = {
  verified: { label: "Verified contribution", dot: "bg-[#4FD1A5]", tone: "border-[#4FD1A5]/40 text-fg" },
  candidate: { label: "Candidate · identity pending", dot: "bg-accent", tone: "border-accent/50 text-fg" },
  declared: { label: "Self-declared · unverified", dot: "border border-silver", tone: "border-line-strong text-silver" },
  none: { label: "No public record", dot: "border border-dim", tone: "border-line text-mute" },
};

const TABS = ["Contribution", "Implementation", "Activity"] as const;
type Tab = (typeof TABS)[number];

const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Chips({ items, tone = "default" }: { items: string[]; tone?: "default" | "accent" }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li
          key={t}
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-[0.72rem] tracking-tight",
            tone === "accent" ? "border-accent/40 bg-accent/10 text-fg" : "border-line text-mute",
          )}
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

function ArtFrame({ project }: { project: Project }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 140, damping: 18 });
  const glowX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);
  const glowY = useTransform(my, [-0.5, 0.5], ["20%", "80%"]);

  return (
    <div style={{ perspective: 1200 }} className="w-full">
      <motion.div
        ref={ref}
        data-cursor
        onPointerMove={(e) => {
          if (reduce || e.pointerType === "touch" || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        style={{ rotateX: reduce ? 0 : rx, rotateY: reduce ? 0 : ry, transformStyle: "preserve-3d" }}
        className="relative aspect-[600/430] w-full overflow-hidden rounded-[1.5rem] border border-line bg-surface"
      >
        {/* blueprint grid */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "radial-gradient(ellipse at center, black 40%, transparent 85%)",
          }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            background: useTransform(
              [glowX, glowY] as never,
              ([x, y]: string[]) => `radial-gradient(420px circle at ${x} ${y}, ${project.accent}22, transparent 65%)`,
            ),
          }}
        />
        <div className="absolute inset-0 p-2 sm:p-4" style={{ transform: "translateZ(30px)" }}>
          <ProjectArt kind={project.art} accent={project.accent} title={project.name} />
        </div>
        <span className="mono-label absolute right-4 top-4 hidden !text-[0.62rem] !text-dim sm:block">Conceptual illustration · not a screenshot</span>
        <span className="mono-label absolute left-4 top-4 !text-[0.62rem]" style={{ color: project.accent }}>
          {project.index} / 06
        </span>
      </motion.div>
    </div>
  );
}

export default function ProjectPanel({
  project,
  record,
  loading,
  flip,
}: {
  project: Project;
  record: ContributionRecord;
  loading: boolean;
  flip: boolean;
}) {
  const [tab, setTab] = useState<Tab>("Contribution");
  const st = STATUS[record.status];
  const c = project.contribution;
  const isMine = record.status === "verified" || record.status === "candidate";

  const viewUrl =
    record.status === "candidate"
      ? aliasCommitsUrl(project.repo, record.logins[0] ?? "")
      : aliasCommitsUrl(project.repo, GITHUB_USER);
  const viewLabel = record.status === "candidate" ? "View contribution" : record.status === "verified" ? "View contribution" : "Check commit history";

  return (
    <article id={`project-${project.id}`} className="relative border-t border-line py-16 sm:py-24 lg:py-32" aria-label={project.name}>
      {/* oversized index */}
      <span
        aria-hidden
        className={cn(
          "outline-text pointer-events-none absolute top-8 select-none text-[clamp(8rem,22vw,20rem)] font-semibold leading-none tracking-[-0.06em] opacity-70",
          flip ? "left-4 lg:left-10" : "right-4 lg:right-10",
        )}
      >
        {project.index}
      </span>

      <div className="container-x relative grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <Reveal className={cn("lg:col-span-7", flip ? "lg:order-2" : "lg:order-1")}>
          <ArtFrame project={project} />
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[0.72rem] text-dim">
            <span className="sm:hidden">Conceptual illustration · not a screenshot</span>
            <span className="sm:hidden">·</span>
            <span>Repo owner: {project.owner}</span>
            <span>·</span>
            <span>{project.ownership} project</span>
            <span>·</span>
            <span>Primary language: {project.primaryLanguage}</span>
          </p>
        </Reveal>

        <div className={cn("lg:col-span-5", flip ? "lg:order-1" : "lg:order-2")}>
          <Reveal className="mb-5 flex flex-wrap items-center gap-3">
            <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.08em]", st.tone)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", st.dot, loading && "animate-pulse")} />
              {st.label}
            </span>
          </Reveal>

          <SplitHeading
            as="h3"
            lines={[project.name]}
            label={project.name}
            className="display text-[clamp(3.2rem,7.5vw,6.8rem)]"
          />
          <Reveal delay={0.1}>
            <p className="mt-5 text-[1.3rem] font-medium leading-[1.2] tracking-[-0.025em] text-silver">{project.tagline}</p>
            <p className="mt-5 leading-relaxed text-mute">{project.overview}</p>
            <p className="mt-2 font-mono text-[0.68rem] text-dim">Source: {project.overviewSource}</p>
            <div className="mt-5">
              <p className="mono-label mb-2 !text-[0.66rem]">Project stack (documented by the repo — not a skill claim)</p>
              <Chips items={project.projectStack} />
            </div>
          </Reveal>

          {/* dossier */}
          <Reveal delay={0.12} className="mt-8 rounded-2xl border border-line bg-surface/60">
            <div role="tablist" aria-label={`${project.name} details`} className="scroll-x-hide flex overflow-x-auto border-b border-line px-2">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  id={`${project.id}-tab-${t}`}
                  aria-selected={tab === t}
                  aria-controls={`${project.id}-panel`}
                  onClick={() => setTab(t)}
                  className={cn(
                    "relative min-h-11 whitespace-nowrap px-4 py-3 text-[0.82rem] tracking-tight transition-colors",
                    tab === t ? "text-fg" : "text-mute hover:text-fg",
                  )}
                >
                  {t}
                  {tab === t && <motion.span layoutId={`tab-${project.id}`} className="absolute inset-x-3 bottom-0 h-px bg-accent" />}
                </button>
              ))}
            </div>

            <div id={`${project.id}-panel`} role="tabpanel" aria-labelledby={`${project.id}-tab-${tab}`} className="min-h-[15.5rem] p-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {tab === "Contribution" && (
                    <div className="grid gap-4 text-[0.95rem] leading-relaxed">
                      <p className="mono-label !text-silver">{isMine && record.status === "verified" ? "Collaborative · Verified" : c.category}</p>
                      <p className="text-mute">
                        {record.status === "verified"
                          ? `${record.activity.length} public commit${record.activity.length === 1 ? "" : "s"} attributed to ${GITHUB_USER} found in this repository.`
                          : c.summary}
                      </p>
                      <div>
                        <p className="mono-label mb-2 !text-[0.66rem]">Technologies in the contribution</p>
                        {c.technologies.length && isMine ? (
                          <Chips items={c.technologies} tone="accent" />
                        ) : (
                          <p className="font-mono text-[0.78rem] text-dim">None attributed — nothing verifiable to list.</p>
                        )}
                      </div>
                      {c.note && <p className="border-l border-line-strong pl-3 font-mono text-[0.72rem] leading-relaxed text-dim">{c.note}</p>}
                    </div>
                  )}

                  {tab === "Implementation" && (
                    <div className="grid gap-5 text-[0.92rem] leading-relaxed">
                      {isMine && c.implementation.length > 0 && (
                        <div>
                          <p className="mono-label mb-2 !text-[0.66rem] !text-accent">What the contribution implemented</p>
                          <ul className="grid gap-2 text-mute">
                            {c.implementation.map((i) => (
                              <li key={i} className="flex gap-3">
                                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                                {i}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div>
                        <p className="mono-label mb-2 !text-[0.66rem]">Project architecture · as documented by the repository</p>
                        <dl className="divide-y divide-line">
                          {project.architecture.map((f) => (
                            <div key={f.label} className="grid gap-1 py-2 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                              <dt className="font-mono text-[0.72rem] text-dim">{f.label}</dt>
                              <dd className="text-mute">{f.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  )}

                  {tab === "Activity" && (
                    <div>
                      {record.activity.length ? (
                        <ul className="divide-y divide-line">
                          {record.activity.map((a) => (
                            <li key={a.sha}>
                              <a
                                href={a.url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="group grid grid-cols-[auto_1fr_auto] items-start gap-3 py-3 transition-colors hover:text-fg"
                              >
                                <GitCommitHorizontal size={16} className="mt-0.5 text-accent" />
                                <span className="min-w-0">
                                  <span className="block truncate text-[0.88rem] text-silver group-hover:text-fg">{a.message}</span>
                                  <span className="font-mono text-[0.68rem] text-dim">
                                    {a.sha.slice(0, 7)} · {when(a.date)} · by {a.author}
                                  </span>
                                </span>
                                <ArrowUpRight size={14} className="mt-1 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="grid gap-3 text-[0.92rem] leading-relaxed text-mute">
                          <p>
                            No public commits, pull requests or issues authored by <span className="font-mono text-fg">{GITHUB_USER}</span> were found in
                            this repository.
                          </p>
                          <p className="font-mono text-[0.72rem] text-dim">
                            Checked via the GitHub API on each visit ·{" "}
                            {loading ? "checking…" : record.source === "snapshot" ? "using verified snapshot" : "live result"}
                          </p>
                        </div>
                      )}
                      {record.status === "candidate" && (
                        <p className="mt-3 border-t border-line pt-3 font-mono text-[0.7rem] leading-relaxed text-dim">
                          Authored by {record.logins.join(", ")} — a distinct GitHub account. Shown as candidate evidence only.
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group inline-flex min-h-11 items-center gap-1.5 border-b border-fg/70 pb-0.5 text-[0.92rem]"
            >
              Original repository
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href={viewUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group inline-flex min-h-11 items-center gap-1.5 text-[0.92rem] text-mute transition-colors hover:text-fg"
            >
              {viewLabel}
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex min-h-11 items-center gap-1.5 text-[0.92rem] text-mute transition-colors hover:text-fg"
              >
                Project site
                <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </Reveal>
        </div>
      </div>
    </article>
  );
}
