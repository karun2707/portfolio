import { ArrowUpRight } from "lucide-react";
import { GITHUB_URL } from "@/config/identity";
import { useProfile } from "@/hooks/useGithub";
import SceneSlot from "@/components/three/SceneSlot";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/ui/Reveal";
import Parallax from "@/components/ui/Parallax";

const interests = [
  { k: "Platforms", v: "Multi-tenant systems" },
  { k: "AI", v: "AI-augmented tooling" },
  { k: "Infrastructure", v: "Supply-chain infra" },
  { k: "Architecture", v: "Distributed systems" },
  { k: "Mobile", v: "Mobile-first design" },
  { k: "Craft", v: "Typed APIs · clean commits" },
];

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export default function About() {
  const { data: p, source } = useProfile();

  const facts: [string, string][] = [
    ["Handle", `@${p.login}`],
    ["Name on GitHub", p.name?.trim() || "—"],
    ["GitHub bio", p.bio ? `“${p.bio}”` : "—"],
    ["On GitHub since", fmt(p.created_at)],
    ["Public repositories", String(p.public_repos)],
  ];

  return (
    <section id="about" className="relative py-28 sm:py-40" aria-label="About">
      <div className="container-x">
        <SectionHeader index="01" eyebrow="About" lines={["Beyond", "the Code."]} />

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-[clamp(1.5rem,2.8vw,2.5rem)] font-medium leading-[1.18] tracking-[-0.03em]">
                A systems-minded engineer who cares about{" "}
                <span className="text-accent">clean architecture</span>, type safety, and code that{" "}
                <span className="text-mute">survives contact with the real world.</span>
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-10 grid max-w-2xl gap-5 text-[1.05rem] leading-relaxed text-mute">
              <p>
                I'm a Computer Engineering student who learns by studying real systems — ERP platforms, supply-chain
                traceability, developer tooling, applied AI — and by contributing to the people building them.
              </p>
              <p>
                What pulls me in is the seam where products meet infrastructure: how a mobile scan becomes a signed API
                call, how a dependency graph can predict a conflict, how a model's claim can be tied back to its source.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-12">
              <p className="mono-label mb-4">Areas of exploration</p>
              <ul className="grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                {interests.map((i) => (
                  <li key={i.k} className="bg-ink p-4 transition-colors hover:bg-surface">
                    <span className="mono-label block !text-dim">{i.k}</span>
                    <span className="mt-1 block text-[0.95rem] tracking-tight">{i.v}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1} className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
              <blockquote className="max-w-md border-l border-accent/60 pl-5 text-[1.05rem] italic leading-relaxed text-silver">
                Clean commits, typed APIs, zero-footgun architecture.
              </blockquote>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-1.5 border-b border-line-strong pb-1 text-[0.95rem] transition-colors hover:border-fg"
              >
                View GitHub profile
                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Parallax speed={3}>
              <div
                data-cursor
                className="relative aspect-square w-full overflow-hidden rounded-[1.75rem] border border-line bg-[radial-gradient(circle_at_50%_40%,rgba(139,124,255,0.1),transparent_60%),var(--color-surface)]"
              >
                <SceneSlot kind="about" className="absolute inset-0" />
                <span className="mono-label absolute left-5 top-5">Systems lattice</span>
                <span className="mono-label absolute bottom-5 right-5 !text-dim">Move your pointer</span>
              </div>
            </Parallax>

            <Reveal delay={0.1} className="mt-6">
              <dl className="divide-y divide-line rounded-2xl border border-line bg-surface/50">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6 px-5 py-3">
                    <dt className="mono-label">{k}</dt>
                    <dd className="text-right font-mono text-[0.82rem] text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 font-mono text-[0.7rem] leading-relaxed text-dim">
                {source === "live" || source === "cache" ? "Live from the GitHub API." : "Verified snapshot."} Narrative
                drawn from the developer's GitHub bio and profile README. No employment, education or awards beyond that
                are claimed.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
