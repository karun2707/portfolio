import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Edges } from "@react-three/drei";
import * as THREE from "three";
import Stage, { Studio, usePointer, useSceneState } from "./Stage";
import { colors } from "@/theme/tokens";

/** deterministic PRNG so the composition is identical every load */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Icosahedral lattice: vertices + edges → "interconnected systems". */
function useLattice(R: number) {
  return useMemo(() => {
    const t = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ];
    const verts = raw.map((v) => new THREE.Vector3(v[0], v[1], v[2]).normalize().multiplyScalar(R));
    const L = (2 / Math.sqrt(1 + t * t)) * R * 1.05;
    const edges: [number, number][] = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (verts[i].distanceTo(verts[j]) < L) edges.push([i, j]);
    const pos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], k) => {
      verts[a].toArray(pos, k * 6);
      verts[b].toArray(pos, k * 6 + 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { verts, edges, geo };
  }, [R]);
}

function Lattice({ R }: { R: number }) {
  const { verts, edges, geo } = useLattice(R);
  const { animate, mobile } = useSceneState();
  const signals = useRef<THREE.InstancedMesh>(null);
  const count = mobile ? 5 : 9;
  const seeds = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: count }, () => ({ e: Math.floor(r() * edges.length), o: r(), s: 0.12 + r() * 0.18 }));
  }, [count, edges.length]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const m = signals.current;
    if (!m) return;
    const t = animate ? clock.elapsedTime : 0;
    seeds.forEach((s, i) => {
      const [a, b] = edges[s.e];
      const p = (t * s.s + s.o) % 1;
      dummy.position.lerpVectors(verts[a], verts[b], p);
      const sc = 0.6 + Math.sin(p * Math.PI) * 0.7;
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color={colors.accent} transparent opacity={0.38} />
      </lineSegments>
      {verts.map((v, i) => (
        <mesh key={i} position={v} castShadow>
          <sphereGeometry args={[0.07, 20, 20]} />
          <meshStandardMaterial color={colors.silver} metalness={1} roughness={0.2} />
        </mesh>
      ))}
      <instancedMesh ref={signals} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#d9d4ff" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Core() {
  const ref = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const { animate } = useSceneState();
  useFrame((_, dt) => {
    if (!animate || !ref.current || !inner.current) return;
    ref.current.rotation.y += dt * 0.12;
    ref.current.rotation.x += dt * 0.05;
    inner.current.rotation.y -= dt * 0.5;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshPhysicalMaterial
          color="#14161d"
          metalness={1}
          roughness={0.2}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
          flatShading
          envMapIntensity={1.4}
        />
        <Edges threshold={12} color={colors.accent} scale={1.003} />
      </mesh>
      <mesh ref={inner} scale={0.9}>
        <octahedronGeometry args={[0.46, 0]} />
        <meshStandardMaterial color="#0b0c12" emissive={colors.accent} emissiveIntensity={1.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

function OrbitRing({ radius, tilt, speed, tube = 0.012 }: { radius: number; tilt: [number, number]; speed: number; tube?: number }) {
  const spin = useRef<THREE.Group>(null);
  const { animate } = useSceneState();
  useFrame((_, dt) => {
    if (animate && spin.current) spin.current.rotation.z += dt * speed;
  });
  return (
    <group rotation={[tilt[0], 0, tilt[1]]}>
      <group ref={spin}>
        <mesh>
          <torusGeometry args={[radius, tube, 12, 160]} />
          <meshStandardMaterial color={colors.silver} metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[radius, 0, 0]} castShadow>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.15} emissive={colors.accent2} emissiveIntensity={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function Slab({ base, size, rot, speed, phase }: { base: [number, number, number]; size: [number, number, number]; rot: [number, number, number]; speed: number; phase: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const { animate } = useSceneState();
  useFrame(({ clock }, dt) => {
    if (!animate || !ref.current) return;
    const t = clock.elapsedTime;
    ref.current.position.y = base[1] + Math.sin(t * speed + phase) * 0.18;
    ref.current.rotation.y += dt * speed * 0.35;
  });
  return (
    <mesh ref={ref} position={base} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshPhysicalMaterial color="#1a1c25" metalness={0.95} roughness={0.32} envMapIntensity={1.1} />
      <Edges threshold={20} color="#3a3d4d" />
    </mesh>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { animate } = useSceneState();
  const positions = useMemo(() => {
    const r = rng(42);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const rad = 4 + r() * 6;
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      a[i * 3] = rad * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = rad * Math.cos(ph) * 0.7;
      a[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
    }
    return a;
  }, [count]);
  useFrame((_, dt) => {
    if (animate && ref.current) ref.current.rotation.y += dt * 0.015;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color={colors.silver} transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function Rig() {
  const group = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const p = usePointer();
  const { animate, mobile } = useSceneState();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const { width, height } = state.size;
    const wide = width / height > 1.1;
    const v = state.viewport;
    const tx = wide ? v.width * 0.2 : 0;
    const ty = wide ? 0 : v.height * (mobile ? 0.3 : 0.26);
    const sc = wide ? 0.92 : mobile ? 0.5 : 0.75;
    const k = animate ? 1 : 100;
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 4, dt * k);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, 4, dt * k);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, sc, 4, dt * k));
    if (!animate) return;
    spin.current += dt * 0.08;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, spin.current + p.x * 0.6, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -p.y * 0.25, 2.5, dt);
    // gentle camera parallax
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, p.x * 0.5, 2, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, p.y * 0.3, 2, dt);
    state.camera.lookAt(0, 0, 0);
  });

  const mob = mobile;
  const slabs = useMemo(() => {
    const r = rng(11);
    const n = mob ? 5 : 9;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + r() * 0.6;
      const rad = 3.4 + r() * 1.5;
      return {
        base: [Math.cos(a) * rad, (r() - 0.5) * 3, Math.sin(a) * rad * 0.65] as [number, number, number],
        size: [0.7 + r() * 0.9, 0.035 + r() * 0.05, 0.4 + r() * 0.6] as [number, number, number],
        rot: [r() * 2.5, r() * 3, r() * 2.5] as [number, number, number],
        speed: 0.25 + r() * 0.35,
        phase: r() * 6,
      };
    });
  }, [mob]);

  return (
    <group ref={group}>
      <Core />
      <Lattice R={2.15} />
      <OrbitRing radius={2.9} tilt={[1.15, 0.25]} speed={0.22} />
      <OrbitRing radius={3.5} tilt={[0.35, -0.55]} speed={-0.14} tube={0.008} />
      {!mob && <OrbitRing radius={4.15} tilt={[1.5, 0.9]} speed={0.08} tube={0.006} />}
      {slabs.map((s, i) => (
        <Slab key={i} {...s} />
      ))}
      {!mob && <ContactShadows position={[0, -3.4, 0]} opacity={0.55} scale={14} blur={3} far={6} resolution={256} color="#000" />}
    </group>
  );
}

export default function HeroScene({ onReady }: { onReady?: () => void }) {
  const { mobile } = { mobile: typeof window !== "undefined" && window.innerWidth < 768 };
  return (
    <Stage onReady={onReady} camera={{ position: [0, 0, 10], fov: 34 }}>
      <ambientLight intensity={0.12} />
      <directionalLight position={[5, 7, 4]} intensity={1.4} color="#cfd6ff" />
      <pointLight position={[-5, -1, 3]} intensity={18} color={colors.accent} distance={14} />
      <Studio />
      <Rig />
      <Particles count={mobile ? 220 : 520} />
    </Stage>
  );
}
