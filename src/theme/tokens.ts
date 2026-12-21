/** Theme tokens mirrored from index.css for use in Three.js / canvas / SVG code. */
export const colors = {
  ink: "#08090C",
  surface: "#101218",
  surface2: "#161922",
  fg: "#F4F4F5",
  mute: "#9296A1",
  dim: "#5C606B",
  accent: "#8B7CFF",
  accent2: "#5B8CFF",
  silver: "#C9CCD4",
} as const;

/** Heatmap intensity ramp (level 0 → 4). Carefully stepped, single hue. */
export const heat = ["#14161D", "#2A2A55", "#4A41A8", "#7467F2", "#B9B0FF"] as const;
