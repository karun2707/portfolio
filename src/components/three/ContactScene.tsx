import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import Stage, { Studio, useSceneState } from "./Stage";
import { colors } from "@/theme/tokens";

function Composition() {
  const group = useRef<THREE.Group>(null);
  const knot = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const { animate, mobile } = useSceneState();

  useFrame((state, dt) => {
    if (!animate) return;
    const g = group.current!;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, state.pointer.x * 0.9, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -state.pointer.y * 0.5, 2.5, dt);
    knot.current!.rotation.z += dt * 0.12;
    knot.current!.rotation.x += dt * 0.07;
    ringA.current!.rotation.z += dt * 0.2;
    ringB.current!.rotation.x -= dt * 0.15;
  });

  const shards = useMemo(
    () => Array.from({ length: mobile ? 6 : 10 }, (_, i) => {
      const a = (i / (mobile ? 6 : 10)) * Math.PI * 2;
      return { p: [Math.cos(a) * 2.7, Math.sin(a * 2) * 0.9, Math.sin(a) * 2.7] as [number, number, number], s: 0.1 + (i % 3) * 0.05 };
    }),
    [mobile],
  );

  return (
    <group ref={group} scale={mobile ? 0.8 : 1}>
      <Float speed={animate ? 1.4 : 0} rotationIntensity={0.2} floatIntensity={0.6}>
        <mesh ref={knot}>
          <torusKnotGeometry args={[0.95, 0.3, mobile ? 160 : 260, 32, 2, 3]} />
          <meshPhysicalMaterial color="#cfd2da" metalness={1} roughness={0.14} clearcoat={0.8} envMapIntensity={1.6} />
        </mesh>
      </Float>
      <mesh ref={ringA} rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[2.1, 0.012, 12, 180]} />
        <meshStandardMaterial color={colors.accent} emissive={colors.accent} emissiveIntensity={0.9} />
      </mesh>
      <mesh ref={ringB} rotation={[0.3, 1, 0.4]}>
        <torusGeometry args={[2.6, 0.008, 12, 180]} />
        <meshStandardMaterial color={colors.silver} metalness={1} roughness={0.25} />
      </mesh>
      {shards.map((s, i) => (
        <mesh key={i} position={s.p} rotation={[i, i * 2, 0]}>
          <octahedronGeometry args={[s.s, 0]} />
          <meshPhysicalMaterial color="#14161d" metalness={1} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

export default function ContactScene({ onReady }: { onReady?: () => void }) {
  return (
    <Stage onReady={onReady} camera={{ position: [0, 0, 8], fov: 36 }}>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 5, 4]} intensity={1.3} color="#dfe3ff" />
      <pointLight position={[-4, -2, 3]} intensity={14} color={colors.accent2} distance={12} />
      <Studio />
      <Composition />
    </Stage>
  );
}
