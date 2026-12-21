import { useMemo } from "react";
import { GITHUB_USER, SNAPSHOT_DATE } from "@/config/identity";
import { projects } from "@/data/contributions";
import { useProjectRecords } from "@/hooks/useGithub";
import type { ContributionStatus } from "@/lib/github";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import ProjectPanel from "./ProjectPanel";

const LEGEND: { k: ContributionStatus; label: string; body: string; dot: string }[] = [
  { k: "verified", label: "Verified", body: `Commits, PRs or issues attributed to ${GITHUB_USER} in the public record.`, dot: "bg-[#4FD1A5]" },
  { k: "candidate", label: "Candidate", body: "Work by a same-name account that public data doesn't link to this profile yet.", dot: "bg-accent" },
  { k: "declared", label: "Self-declared", body: "Listed by the developer on his GitHub profile; scope can't be checked from commits.", dot: "border border-silver" },
];

export default function Contributions() {
  const list = useMemo(() => projects, []);
  const records = useProjectRecords(list);
  const counts = list.reduce<Record<string, number>>((a, p) => {
    const s = records[p.id].record.status;
    a[s] = (a[s] ?? 0) + 1;
    return a;
  }, {});
  const sources = list.map((p) => records[p.id].record.source);
  const live = sources.some((s) => s === "live" || s === "cache");

  return (
    <section id="contributions" className="relative pt-28 sm:pt-40" aria-label="Selected contributions">
      <div className="container-x">
        <SectionHeader
          index="02"
          eyebrow="Selected Contributions"
          lines={["Engineering", "Beyond Ownership."]}
          subtitle="Projects I've contributed to, ideas I've helped shape, and systems I've worked on."
        />

        {/* verification ledger */}
        <Reveal className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line lg:mt-24 lg:grid-cols-[1.1fr_repeat(3,1fr)]">
          <div className="bg-ink p-6">
            <p className="mono-label !text-accent">Verification ledger</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-mute">
              All six repositories belong to <span className="text-fg">bhuwanb23</span>. Each is re-checked against GitHub's public API
              on every visit; where it can't be reached, the snapshot from {SNAPSHOT_DATE} is used.
            </p>
            <p className="mt-3 font-mono text-[0.7rem] text-dim">{live ? "● Live check complete" : "○ Using verified snapshot"}</p>
          </div>
          {LEGEND.map((l) => (
            <div key={l.k} className="bg-ink p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.08em]">
                  <span className={`h-1.5 w-1.5 rounded-full ${l.dot}`} />
                  {l.label}
                </span>
                <span className="text-4xl font-semibold tabular-nums tracking-[-0.04em]">{counts[l.k] ?? 0}</span>
              </div>
              <p className="mt-3 text-[0.85rem] leading-relaxed text-mute">{l.body}</p>
            </div>
          ))}
        </Reveal>
      </div>

      <div className="mt-20 lg:mt-28">
        {list.map((p, i) => (
          <ProjectPanel key={p.id} project={p} record={records[p.id].record} loading={records[p.id].loading} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}
