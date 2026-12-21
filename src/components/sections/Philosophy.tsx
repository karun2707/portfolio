import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { principles } from "@/data/philosophy";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import { colors } from "@/theme/tokens";
import { getLenis } from "@/lib/scroll";

const C = 200;
const R = 140;
const pts = principles.map((_, i) => {
  const a = (i / principles.length) * Math.PI * 2 - Math.PI / 2;
  return { x: C + Math.cos(a) * R, y: C + Math.sin(a) * R };
});

function Diagram({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <div className="relative mx-auto aspect-[540/400] w-full max-w-[520px]">
      <svg viewBox="-70 0 540 400" className="h-full w-full overflow-visible" role="group" aria-label="Engineering loop diagram">
        <circle cx={C} cy={C} r={R + 40} fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="2 6" />
        {pts.map((p, i) => {
          const n = pts[(i + 1) % pts.length];
          const closing = i === pts.length - 1;
          return (
            <line
              key={i}
              x1={p.x}
              y1={p.y}
              x2={n.x}
              y2={n.y}
              stroke={i < active ? colors.accent : "rgba(255,255,255,0.14)"}
              strokeOpacity={closing ? 0.6 : 1}
              strokeDasharray={closing ? "3 6" : undefined}
              className={closing ? "flow-dash" : ""}
              style={{ transition: "stroke .6s" }}
            />
          );
        })}
        {pts.map((p, i) => {
          const on = i === active;
          const done = i < active;
          return (
            <g key={i} onClick={() => onPick(i)} style={{ cursor: "pointer" }} role="button" tabIndex={0} aria-label={`Go to ${principles[i].title}`} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(i)}>
              <circle cx={p.x} cy={p.y} r={26} fill="transparent" />
              {on && <circle cx={p.x} cy={p.y} r={22} fill={colors.accent} fillOpacity={0.14} className="pulse-soft" />}
              <circle cx={p.x} cy={p.y} r={on ? 11 : 8} fill={on || done ? colors.accent : colors.surface} stroke={on || done ? colors.accent : "rgba(255,255,255,0.25)"} style={{ transition: "all .5s" }} />
              <text
                x={p.x + (p.x > C + 5 ? 20 : p.x < C - 5 ? -20 : 0)}
                y={p.y + (Math.abs(p.x - C) <= 5 ? (p.y < C ? -22 : 30) : 4)}
                textAnchor={p.x > C + 5 ? "start" : p.x < C - 5 ? "end" : "middle"}
                fill={on ? "#f4f4f5" : "#5c606b"}
                style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", transition: "fill .4s" }}
              >
                {principles[i].title}
              </text>
            </g>
          );
        })}
        <text x={C} y={C + 18} textAnchor="middle" fill="#f4f4f5" style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.06em" }}>
          {principles[active].n}
        </text>
        <text x={C} y={C + 42} textAnchor="middle" fill="#5c606b" style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em" }}>
          THEN ITERATE ↺
        </text>
      </svg>
    </div>
  );
}

export default function Philosophy() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  // scroll-drawn progress line
  useLayoutEffect(() => {
    if (!list.current || !line.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: list.current, start: "top 60%", end: "bottom 60%", scrub: 0.4 } },
      );
    }, list);
    return () => ctx.revert();
  }, []);

  // active step tracking
  useEffect(() => {
    const els = Array.from(list.current?.querySelectorAll("[data-step]") ?? []);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: "-42% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const pick = (i: number) => {
    const el = document.getElementById(`step-${i}`);
    if (!el) return;
    const l = getLenis();
    l ? l.scrollTo(el, { offset: -160, duration: 1.2 }) : el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="approach" className="relative border-t border-line py-28 sm:py-40" aria-label="Engineering approach">
      <div className="container-x">
        <SectionHeader
          index="05"
          eyebrow="Philosophy"
          lines={["How I Approach", "Engineering."]}
          subtitle="Not a job history — a working method. Five steps I return to on every system I touch."
        />

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <Diagram active={active} onPick={pick} />
              </Reveal>
            </div>
          </div>

          <ol ref={list} className="relative lg:col-span-7">
            <span aria-hidden className="absolute bottom-0 left-[0.45rem] top-0 w-px bg-line" />
            <span ref={line} aria-hidden className="absolute bottom-0 left-[0.45rem] top-0 w-px origin-top bg-accent" />
            {principles.map((p, i) => (
              <li key={p.n} id={`step-${i}`} data-step={i} className="relative pb-16 pl-10 last:pb-0 sm:pl-14 lg:pb-28">
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-0 top-3 h-[0.95rem] w-[0.95rem] rounded-full border transition-all duration-500",
                    i <= active ? "scale-110 border-accent bg-accent shadow-[0_0_24px_rgba(139,124,255,0.6)]" : "border-line-strong bg-ink",
                  )}
                />
                <motion.div animate={{ opacity: i === active ? 1 : 0.45 }} transition={{ duration: 0.5 }}>
                  <p className="mono-label !text-accent">{p.n} — Step</p>
                  <h3 className="display mt-3 text-[clamp(2.6rem,6vw,5rem)]">{p.title}</h3>
                  <p className="mt-5 max-w-lg text-[clamp(1.1rem,1.6vw,1.35rem)] leading-snug tracking-tight text-silver">{p.body}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {p.detail.map((d) => (
                      <li key={d} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.72rem] text-mute">
                        {d}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
