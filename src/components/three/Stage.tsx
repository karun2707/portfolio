import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useIsMobile, useReducedMotion } from "@/hooks/useMedia";

interface SceneState {
  animate: boolean;
  mobile: boolean;
}
const SceneCtx = createContext<SceneState>({ animate: true, mobile: false });
export const useSceneState = () => useContext(SceneCtx);

/** Window-level normalised pointer (-1..1), independent of DOM layering over the canvas. */
const pointer = { x: 0, y: 0 };
let listening = false;
export function usePointer() {
  useEffect(() => {
    if (listening) return;
    listening = true;
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
  }, []);
  return pointer;
}

/** Baked studio lighting — no network HDRI fetch. */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity}>
      <color attach="background" args={["#05060a"]} />
      <Lightformer form="rect" intensity={4} position={[0, 6, 2]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.4} color="#8b7cff" position={[-6, 1, 1]} scale={[1.6, 8, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.2} color="#5b8cff" position={[6, 0, -2]} scale={[1.2, 9, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 0, -7]} scale={6} />
      <Lightformer form="rect" intensity={0.8} position={[0, -4, 3]} scale={[8, 1, 1]} rotation-x={-Math.PI / 2} />
    </Environment>
  );
}

interface StageProps {
  children: ReactNode;
  camera?: { position: [number, number, number]; fov: number };
  className?: string;
  onReady?: () => void;
}

/**
 * Canvas shell: transparent background, capped DPR, renders only while on-screen,
 * and drops to a single static frame for reduced-motion users.
 */
export default function Stage({ children, camera = { position: [0, 0, 9], fov: 35 }, className, onReady }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduce = useReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className ?? "absolute inset-0"}>
      <Canvas
        frameloop={reduce ? "demand" : visible ? "always" : "never"}
        dpr={mobile ? [1, 1.5] : [1, 1.75]}
        camera={camera}
        gl={{ antialias: !mobile, powerPreference: "high-performance", alpha: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          requestAnimationFrame(() => onReady?.());
        }}
      >
        <SceneCtx.Provider value={{ animate: !reduce, mobile }}>{children}</SceneCtx.Provider>
      </Canvas>
    </div>
  );
}
