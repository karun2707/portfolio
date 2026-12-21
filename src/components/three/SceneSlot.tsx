import { lazy, Suspense, useState } from "react";
import { useWebGL } from "@/hooks/useMedia";
import StaticArt from "./StaticArt";

const Hero = lazy(() => import("./HeroScene"));
const About = lazy(() => import("./AboutScene"));
const Contact = lazy(() => import("./ContactScene"));
const scenes = { hero: Hero, about: About, contact: Contact } as const;

export type SceneKind = keyof typeof scenes;

/**
 * Loads a heavy R3F scene on demand. Until it arrives — or when WebGL is
 * unavailable — a lightweight static SVG composition is shown instead.
 */
export default function SceneSlot({ kind, className }: { kind: SceneKind; className?: string }) {
  const gl = useWebGL();
  const Scene = scenes[kind];
  const [ready, setReady] = useState(false);
  return (
    <div className={className} aria-hidden="true">
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}>
        <StaticArt kind={kind} />
      </div>
      {gl && (
        <Suspense fallback={null}>
          <Scene onReady={() => setReady(true)} />
        </Suspense>
      )}
    </div>
  );
}
