import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/cn";

interface Props {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  /** start only after the opening loader completes (hero) */
  waitForReady?: boolean;
  delay?: number;
  /** plain text for assistive tech */
  label?: string;
}

/** Masked line-by-line headline reveal. */
export default function SplitHeading({ lines, as: Tag = "h2", className, waitForReady, delay = 0, label }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useApp();
  const armed = !waitForReady || ready;

  useLayoutEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const inner = ref.current.querySelectorAll(".line-inner");
    if (!armed) {
      gsap.set(inner, { yPercent: 115 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: 115, rotate: 2 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.25,
          delay,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: waitForReady ? undefined : { trigger: ref.current, start: "top 88%", once: true },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [armed, delay, waitForReady]);

  return (
    <Tag ref={ref} className={className} aria-label={label}>
      {lines.map((l, i) => (
        <span key={i} className="line-mask" aria-hidden={label ? true : undefined}>
          <span className={cn("line-inner")}>{l}</span>
        </span>
      ))}
    </Tag>
  );
}
