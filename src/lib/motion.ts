import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const EASE = "expo.out";
export const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const canHover = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Debounced global ScrollTrigger refresh — lazy sections change document height after mount. */
let t: number | undefined;
export function refreshScrollTriggers() {
  window.clearTimeout(t);
  t = window.setTimeout(() => ScrollTrigger.refresh(), 150);
}
