import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";
import Magnetic from "./Magnetic";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: "primary" | "ghost";
  external?: boolean;
  children: ReactNode;
  arrow?: boolean;
}

export default function Button({ variant = "primary", external, children, className, arrow = true, ...rest }: Props) {
  return (
    <Magnetic>
      <a
        {...rest}
        {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
        className={cn(
          "group relative inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full px-6 text-[0.95rem] font-medium tracking-tight transition-colors duration-300",
          variant === "primary"
            ? "bg-fg text-ink hover:bg-white"
            : "border border-line-strong text-fg hover:border-fg/60 hover:bg-white/[0.03]",
          className,
        )}
      >
        <span className="relative z-10">{children}</span>
        {arrow && (
          <ArrowUpRight
            size={17}
            className="relative z-10 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        )}
      </a>
    </Magnetic>
  );
}
