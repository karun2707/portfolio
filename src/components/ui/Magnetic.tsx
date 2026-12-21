import { useEffect, useRef, type ReactNode } from "react";
import { gsap, canHover, prefersReducedMotion } from "@/lib/motion";

/** Wraps an interactive element and pulls it gently toward the pointer. */
export default function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover() || prefersReducedMotion()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1, 0.55)" });
    const y = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1, 0.55)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * strength);
      y((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);

  return (
    <span ref={ref} className={className ?? "inline-block"}>
      {children}
    </span>
  );
}
