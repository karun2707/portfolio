import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { lockScroll } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/motion";

/** Short, choreographed opening (~1.7s). Reduced-motion users skip straight through. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    lockScroll(true);
    const total = reduce ? 150 : 1500;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - p, 3);
      setPct(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(step);
      else setTimeout(() => setVisible(false), reduce ? 0 : 180);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      lockScroll(false);
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        lockScroll(false);
        onDone();
      }}
    >
      {visible && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[300] flex flex-col justify-between bg-ink px-6 py-6 sm:px-10 sm:py-8"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          role="status"
          aria-label="Loading portfolio"
        >
          <div className="flex items-center justify-between mono-label">
            <span>K Arun / Portfolio</span>
            <span>{new Date().getFullYear()}</span>
          </div>

          <div className="overflow-hidden">
            <div className="flex overflow-hidden text-[clamp(4.5rem,19vw,17rem)] font-semibold leading-[0.9] tracking-[-0.06em]">
              {"KARUN".split("").map((c, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block"
                >
                  {c}
                </motion.span>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="h-px flex-1 bg-line">
              <div className="h-px bg-accent" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono text-sm tabular-nums text-mute">{String(pct).padStart(3, "0")}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
