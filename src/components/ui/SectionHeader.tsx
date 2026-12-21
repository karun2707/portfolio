import type { ReactNode } from "react";
import Reveal from "./Reveal";
import SplitHeading from "./SplitHeading";

interface Props {
  index: string;
  eyebrow: string;
  lines: string[];
  subtitle?: ReactNode;
  className?: string;
}

/** Editorial section opener: numbered eyebrow, big masked headline, optional lede. */
export default function SectionHeader({ index, eyebrow, lines, subtitle, className }: Props) {
  return (
    <header className={className}>
      <Reveal className="mb-8 flex items-center gap-4">
        <span className="mono-label text-accent">{index}</span>
        <span className="h-px w-10 bg-line-strong" />
        <span className="mono-label">{eyebrow}</span>
      </Reveal>
      <SplitHeading
        as="h2"
        label={lines.join(" ")}
        lines={lines}
        className="display text-[clamp(2.6rem,8vw,7.5rem)]"
      />
      {subtitle && (
        <Reveal delay={0.15} className="mt-8 max-w-2xl text-lg leading-relaxed text-mute sm:text-xl">
          {subtitle}
        </Reveal>
      )}
    </header>
  );
}
