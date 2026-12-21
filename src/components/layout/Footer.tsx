import { ArrowUpRight } from "lucide-react";
import { DISPLAY_NAME, GITHUB_URL, NAV_ITEMS } from "@/config/identity";
import { scrollToId } from "@/lib/scroll";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line">
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr] md:items-start">
        <div>
          <p className="text-2xl font-semibold tracking-[-0.04em]">{DISPLAY_NAME}</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-mute">
            Software developer. Every statistic and contribution on this site is read from public GitHub records.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="mono-label mb-4">Navigate</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(n.id);
                  }}
                  className="inline-block py-1 text-mute transition-colors hover:text-fg"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mono-label mb-4">Elsewhere</p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="group inline-flex items-center gap-1.5 py-1 text-sm text-fg"
          >
            github.com/karun2707
            <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      <div className="container-x flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-dim sm:flex-row">
        <span>© {year} K Arun. All rights reserved.</span>
        <span className="font-mono">Showcased repositories belong to their respective owners.</span>
      </div>
    </footer>
  );
}
