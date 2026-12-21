import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { GITHUB_URL } from "@/config/identity";
import { useApp } from "@/context/AppContext";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { scrollToId } from "@/lib/scroll";
import SceneSlot from "@/components/three/SceneSlot";
import SplitHeading from "@/components/ui/SplitHeading";
import Button from "@/components/ui/Button";

const fade = (delay: number, ready: boolean) => ({
  initial: { opacity: 0, y: 24 },
  animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
  transition: { duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export default function Hero() {
  const { ready } = useApp();
  const root = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  // scroll-linked exit: copy drifts up, scene recedes
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(content.current, { yPercent: -14, autoAlpha: 0.1, ease: "none", scrollTrigger: st });
      gsap.to(scene.current, { yPercent: 10, scale: 0.94, ease: "none", scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="home" ref={root} className="relative isolate min-h-[100svh] overflow-hidden" aria-label="Introduction">
      {/* 3D centerpiece */}
      <div ref={scene} className="absolute inset-0 -z-10">
        <SceneSlot kind="hero" className="absolute inset-0" />
      </div>
      {/* readability veil */}
      <div className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(to_top,var(--color-ink)_30%,rgba(8,9,12,0.88)_52%,transparent_80%)] md:bg-[linear-gradient(100deg,var(--color-ink)_12%,rgba(8,9,12,0.72)_38%,transparent_68%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-40 bg-gradient-to-t from-ink to-transparent" />

      <div ref={content} className="container-x relative flex min-h-[100svh] flex-col justify-end pb-8 pt-28 sm:pb-10">
        <motion.p {...fade(0.1, ready)} className="mono-label mb-6 flex items-center gap-3">
          <span className="h-px w-8 bg-accent" />
          K Arun <span className="hidden sm:inline">· Full-stack developer </span>· @karun2707
        </motion.p>

        <h1 className="sr-only">KARUN — Building digital experiences. Engineering what comes next.</h1>
        <SplitHeading
          as="div"
          waitForReady
          lines={["KARUN"]}
          className="display -ml-[0.04em] text-[clamp(5.2rem,21vw,19rem)] leading-[0.82]"
        />

        <motion.div {...fade(0.55, ready)} className="mt-8 max-w-3xl md:mt-10">
          <p className="text-[clamp(1.5rem,3.4vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.035em]" aria-hidden>
            Building digital experiences.
            <br />
            <span className="text-mute">Engineering what comes next.</span>
          </p>
        </motion.div>

        <motion.p {...fade(0.7, ready)} className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-mute">
          A systems-minded full-stack developer and Computer Engineering student, drawn to multi-tenant platforms,
          AI-augmented tooling and supply-chain infrastructure.
          <span className="mt-1 block font-mono text-[0.72rem] text-dim">— from the developer's GitHub profile</span>
        </motion.p>

        <motion.div {...fade(0.85, ready)} className="mt-9 flex flex-wrap items-center gap-3">
          <Button
            href="#contributions"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("contributions");
            }}
          >
            Explore My Work
          </Button>
          <Button href={GITHUB_URL} external variant="ghost">
            GitHub Profile
          </Button>
        </motion.div>

        <motion.div
          {...fade(1.1, ready)}
          className="mt-14 flex items-end justify-between gap-6 border-t border-line pt-5 sm:mt-16"
        >
          <span className="mono-label flex items-center gap-3">
            <span className="relative block h-8 w-px overflow-hidden bg-line-strong">
              <span className="absolute inset-x-0 top-0 h-3 bg-fg" style={{ animation: "scan-line 2.2s ease-in-out infinite" }} />
            </span>
            Scroll
          </span>
          <span className="mono-label hidden text-right sm:block">06 selected contributions · live GitHub data</span>
        </motion.div>
      </div>
    </section>
  );
}
