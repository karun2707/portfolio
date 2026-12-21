import { ArrowUpRight } from "lucide-react";
import GithubIcon from "@/components/ui/GithubIcon";
import { GITHUB_URL, GITHUB_USER } from "@/config/identity";
import SceneSlot from "@/components/three/SceneSlot";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";

const issueUrl = `${GITHUB_URL}/${GITHUB_USER}/issues/new?title=${encodeURIComponent("Hello Arun")}&body=${encodeURIComponent(
  "Hi Arun — I came across your portfolio and wanted to talk about…",
)}`;

export default function Contact() {
  return (
    <section id="contact" className="relative isolate overflow-hidden border-t border-line" aria-label="Contact">
      <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[58%]">
        <SceneSlot kind="contact" className="absolute inset-0" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(to_top,var(--color-ink)_20%,rgba(8,9,12,0.5)_60%,transparent)] lg:bg-[linear-gradient(90deg,var(--color-ink)_30%,rgba(8,9,12,0.6)_55%,transparent_80%)]" />

      <div className="container-x relative flex min-h-[92svh] flex-col justify-end py-24 sm:py-32 lg:justify-center">
        <Reveal className="mb-8 flex items-center gap-4">
          <span className="mono-label text-accent">06</span>
          <span className="h-px w-10 bg-line-strong" />
          <span className="mono-label">Contact</span>
        </Reveal>

        <SplitHeading
          as="h2"
          label="Have an interesting idea? Let's build it."
          lines={["Have an", "interesting idea?", <span key="b" className="text-mute">Let's build it.</span>]}
          className="display max-w-4xl text-[clamp(2.8rem,8.4vw,8rem)]"
        />

        <Reveal delay={0.1} className="mt-10 max-w-lg text-lg leading-relaxed text-mute">
          <p>
            No public email is listed on this profile, so GitHub is the open door. Start a thread in an issue, or follow the work as it grows.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-10 flex flex-wrap items-center gap-3">
          <Button href={issueUrl} external>
            Start a conversation
          </Button>
          <Button href={GITHUB_URL} external variant="ghost" arrow={false}>
            <span className="inline-flex items-center gap-2">
              <GithubIcon size={17} /> github.com/{GITHUB_USER}
            </span>
          </Button>
        </Reveal>

        <Reveal delay={0.2} className="mt-12 grid max-w-xl gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer noopener" className="group bg-ink/90 p-5 transition-colors hover:bg-surface">
            <span className="mono-label">GitHub</span>
            <span className="mt-2 flex items-center justify-between text-[0.95rem]">
              @{GITHUB_USER}
              <ArrowUpRight size={16} className="text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </a>
          <div className="bg-ink/90 p-5">
            <span className="mono-label">Email</span>
            <span className="mt-2 block text-[0.95rem] text-dim">Not publicly listed</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
