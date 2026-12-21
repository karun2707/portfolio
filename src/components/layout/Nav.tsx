import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { GITHUB_URL, NAV_ITEMS } from "@/config/identity";
import { useActiveSection } from "@/hooks/useMedia";
import { scrollToId, lockScroll } from "@/lib/scroll";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/cn";

const SECTION_IDS = [...NAV_ITEMS.map((n) => n.id), "approach"] as const;

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const { ready } = useApp();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!ready) return;
    lockScroll(open);
    return () => lockScroll(false);
  }, [open, ready]);

  const go = (id: string) => {
    setOpen(false);
    // let the overlay release the scroll lock first
    setTimeout(() => scrollToId(id), open ? 350 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className={cn("fixed inset-x-0 top-0 flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-5", open ? "z-[130]" : "z-[100]")}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
          className="flex h-11 items-center gap-2 rounded-full pr-3 font-semibold tracking-tight"
          aria-label="K Arun — back to top"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-ink/60 font-mono text-[0.8rem] text-accent backdrop-blur">
            K/
          </span>
          <span className="hidden text-[0.95rem] sm:inline">Arun</span>
        </a>

        <nav
          aria-label="Primary"
          className={cn(
            "hidden items-center gap-1 rounded-full border p-1 transition-all duration-500 md:flex",
            scrolled ? "border-line bg-ink/70 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl" : "border-transparent bg-transparent",
          )}
        >
          {NAV_ITEMS.map((item) => {
            const on = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={on ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                className={cn(
                  "relative rounded-full px-4 py-2 text-[0.85rem] tracking-tight transition-colors duration-300",
                  on ? "text-fg" : "text-mute hover:text-fg",
                )}
              >
                {on && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/[0.07]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="group hidden h-11 items-center gap-1.5 rounded-full border border-line px-4 text-[0.85rem] text-mute transition-colors hover:border-line-strong hover:text-fg md:inline-flex"
          >
            @karun2707
            <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-[120] grid h-11 w-11 place-items-center rounded-full border border-line-strong bg-ink/70 backdrop-blur md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.25rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.75rem) 2.25rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.25rem)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[110] flex flex-col justify-between bg-ink px-6 pb-10 pt-28 md:hidden"
          >
            <ul className="flex flex-col">
              {NAV_ITEMS.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-line"
                >
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.id);
                    }}
                    className="flex min-h-16 items-baseline gap-4 py-3 text-[2.4rem] font-semibold tracking-[-0.04em]"
                  >
                    <span className="mono-label w-6 !text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer noopener" className="mono-label inline-flex items-center gap-2">
              github.com/karun2707 <ArrowUpRight size={14} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
