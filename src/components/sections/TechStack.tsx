import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { evidenceMeta, evidenceOrder, techGroups, type Evidence, type TechItem } from "@/data/tech";
import { cn } from "@/utils/cn";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import { colors } from "@/theme/tokens";

const primary = (i: TechItem): Evidence => evidenceOrder.find((e) => i.evidence.includes(e)) ?? "declared";

/** Visual encoding of evidence strength — shared by SVG nodes and chips. */
const nodeStyle: Record<Evidence, { fill: string; stroke: string; dash?: string; w: number }> = {
  verified: { fill: "#4FD1A5", stroke: "#4FD1A5", w: 1.5 },
  candidate: { fill: colors.accent, stroke: colors.accent, w: 1.5 },
  site: { fill: colors.silver, stroke: colors.silver, w: 1.5 },
  declared: { fill: "transparent", stroke: colors.mute, w: 1.2 },
  exploring: { fill: "transparent", stroke: colors.accent2, dash: "2 3", w: 1.2 },
};

function Legend({ counts }: { counts: Record<Evidence, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return (
    <div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden>
        {evidenceOrder.map((e) =>
          counts[e] ? <span key={e} style={{ width: `${(counts[e] / total) * 100}%`, background: nodeStyle[e].stroke, opacity: e === "declared" ? 0.45 : 1 }} /> : null,
        )}
      </div>
      <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-5">
        {evidenceOrder.map((e) => (
          <li key={e} className="text-[0.8rem] leading-snug text-mute">
            <span className="mb-1 flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-fg">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <circle cx="6" cy="6" r="4.5" fill={nodeStyle[e].fill} stroke={nodeStyle[e].stroke} strokeWidth={nodeStyle[e].w} strokeDasharray={nodeStyle[e].dash} />
              </svg>
              {evidenceMeta[e].label} <span className="text-dim">· {counts[e]}</span>
            </span>
            {evidenceMeta[e].hint}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Constellation({ items, active, onActive }: { items: TechItem[]; active: string | null; onActive: (n: string | null) => void }) {
  const cx = 260, cy = 200, R = 135;
  const pos = items.map((_, i) => {
    const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + Math.cos(a) * R * 1.25, y: cy + Math.sin(a) * R, a };
  });
  return (
    <svg viewBox="-110 0 740 400" className="hidden h-auto w-full md:block" role="presentation" aria-hidden>
      <ellipse cx={cx} cy={cy} rx={R * 1.25 + 34} ry={R + 34} fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="2 6" />
      {pos.map((p, i) => {
        const next = pos[(i + 1) % pos.length];
        return <line key={`r${i}`} x1={p.x} y1={p.y} x2={next.x} y2={next.y} stroke="rgba(255,255,255,0.06)" />;
      })}
      {pos.map((p, i) => {
        const on = active === items[i].name;
        return (
          <motion.line
            key={`l${i}`}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke={on ? colors.accent : "rgba(139,124,255,0.28)"}
            strokeWidth={on ? 1.4 : 1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={5} fill={colors.accent} />
      <circle cx={cx} cy={cy} r={16} fill="none" stroke={colors.accent} strokeOpacity={0.35} className="pulse-soft" />
      {pos.map((p, i) => {
        const it = items[i];
        const s = nodeStyle[primary(it)];
        const on = active === it.name;
        const right = Math.cos(p.a) >= -0.1;
        return (
          <motion.g
            key={it.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 + i * 0.05 }}
            onPointerEnter={() => onActive(it.name)}
            onPointerLeave={() => onActive(null)}
            style={{ cursor: "default" }}
          >
            {on && <circle cx={p.x} cy={p.y} r={16} fill={colors.accent} fillOpacity={0.12} />}
            <circle cx={p.x} cy={p.y} r={on ? 8 : 6} fill={s.fill} stroke={s.stroke} strokeWidth={s.w} strokeDasharray={s.dash} style={{ transition: "r .25s" }} />
            <text
              x={p.x + (right ? 14 : -14)}
              y={p.y + 4}
              textAnchor={right ? "start" : "end"}
              fill={on ? "#f4f4f5" : "#9296a1"}
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, transition: "fill .25s" }}
            >
              {it.name}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

export default function TechStack() {
  const [gid, setGid] = useState("frontend");
  const [hover, setHover] = useState<string | null>(null);
  const group = techGroups.find((g) => g.id === gid)!;
  const activeItem = group.items.find((i) => i.name === hover) ?? null;

  const counts = useMemo(() => {
    const c = { verified: 0, candidate: 0, site: 0, declared: 0, exploring: 0 } as Record<Evidence, number>;
    techGroups.forEach((g) => g.items.forEach((i) => c[primary(i)]++));
    return c;
  }, []);

  return (
    <section id="technologies" className="relative py-28 sm:py-40" aria-label="Technologies">
      <div className="container-x">
        <SectionHeader
          index="03"
          eyebrow="Technologies"
          lines={["Tools of", "the Trade."]}
          subtitle="Grouped by what the public record can actually support. Nothing is inflated: self-declared skills are labelled as such, and empty evidence is left empty."
        />

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-14">
          {/* category index */}
          <Reveal className="lg:col-span-5">
            <ul role="tablist" aria-label="Technology categories" className="divide-y divide-line border-y border-line">
              {techGroups.map((g, i) => {
                const on = g.id === gid;
                return (
                  <li key={g.id}>
                    <button
                      role="tab"
                      aria-selected={on}
                      aria-controls="tech-panel"
                      onClick={() => {
                        setGid(g.id);
                        setHover(null);
                      }}
                      className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className={cn("font-mono text-[0.72rem] transition-colors", on ? "text-accent" : "text-dim")}>{String(i + 1).padStart(2, "0")}</span>
                        <span
                          className={cn(
                            "text-[clamp(1.4rem,2.6vw,2.2rem)] font-medium tracking-[-0.035em] transition-all duration-500",
                            on ? "translate-x-2 text-fg" : "text-mute group-hover:translate-x-1 group-hover:text-fg",
                          )}
                        >
                          {g.title}
                        </span>
                      </span>
                      <span className={cn("font-mono text-[0.75rem] tabular-nums transition-colors", on ? "text-fg" : "text-dim")}>{String(g.items.length).padStart(2, "0")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* detail panel */}
          <Reveal className="lg:col-span-7" delay={0.1}>
            <div id="tech-panel" role="tabpanel" className="relative overflow-hidden rounded-[1.5rem] border border-line bg-surface/60 p-5 sm:p-8">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/[0.07] blur-3xl" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={gid}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-xl font-medium tracking-tight">{group.title}</h3>
                    <span className="mono-label">{group.items.length} listed</span>
                  </div>
                  <p className="mt-1 text-sm text-mute">{group.blurb}</p>

                  <Constellation items={group.items} active={hover} onActive={setHover} />

                  <ul className="mt-4 flex flex-wrap gap-2 md:mt-0">
                    {group.items.map((it) => {
                      const s = nodeStyle[primary(it)];
                      const on = hover === it.name;
                      return (
                        <li key={it.name}>
                          <button
                            type="button"
                            onPointerEnter={() => setHover(it.name)}
                            onPointerLeave={() => setHover(null)}
                            onFocus={() => setHover(it.name)}
                            onBlur={() => setHover(null)}
                            onClick={() => setHover(it.name)}
                            className={cn(
                              "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.82rem] tracking-tight transition-colors",
                              on ? "border-accent/60 bg-accent/10 text-fg" : "border-line text-mute hover:border-line-strong hover:text-fg",
                            )}
                          >
                            <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden>
                              <circle cx="6" cy="6" r="4.5" fill={s.fill} stroke={s.stroke} strokeWidth={s.w + 0.3} strokeDasharray={s.dash} />
                            </svg>
                            {it.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-5 min-h-[4.5rem] rounded-xl border border-line bg-ink/50 p-4" aria-live="polite">
                    {activeItem ? (
                      <>
                        <p className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-fg">
                          {activeItem.name}
                          {activeItem.evidence.map((e) => (
                            <span key={e} className="rounded-full border border-line px-2 py-0.5 text-[0.62rem] text-mute">
                              {evidenceMeta[e].label}
                            </span>
                          ))}
                        </p>
                        <p className="mt-2 text-[0.85rem] leading-relaxed text-mute">{activeItem.proof}</p>
                      </>
                    ) : (
                      <p className="text-[0.85rem] leading-relaxed text-dim">Hover or focus a technology to see the evidence behind it.</p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16" delay={0.05}>
          <p className="mono-label mb-4">Evidence mix · all {Object.values(counts).reduce((a, b) => a + b, 0)} technologies</p>
          <Legend counts={counts} />
        </Reveal>
      </div>
    </section>
  );
}
