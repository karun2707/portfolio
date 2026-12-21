import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import Stage, { Studio, useSceneState } from "./Stage";
import { colors } from "@/theme/tokens";

const N = 4;
const GAP = 0.64;

/** A cubic lattice of "modules" that reacts to the pointer — systems that respond to input. */
function Lattice() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const { animate, mobile } = useSceneState();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const base = useMemo(() => {
    const out: THREE.Vector3[] = [];
    const o = ((N - 1) * GAP) / 2;
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) out.push(new THREE.Vector3(x * GAP - o, y * GAP - o, z * GAP - o));
    return out;
  }, []);
  const dark = useMemo(() => new THREE.Color("#1b1e29"), []);
  const lit = useMemo(() => new THREE.Color(colors.accent), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const target = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    if (animate) {
      g.rotation.y += dt * 0.12;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -state.pointer.y * 0.35 + 0.35, 3, dt);
    }
    // pointer in the lattice's local space (approximate, facing camera)
    const px = state.pointer.x * state.viewport.width * 0.5;
    const py = state.pointer.y * state.viewport.height * 0.5;
    target.current.set(animate ? px : 99, animate ? py : 99, 0);
    const inv = new THREE.Vector3();
    base.forEach((b, i) => {
      inv.copy(b).applyMatrix4(g.matrixWorld);
      const d = inv.distanceTo(target.current);
      const f = Math.max(0, 1 - d / 1.7);
      const s = 0.3 + f * 0.34;
      dummy.position.copy(b).addScaledVector(b.clone().normalize(), f * 0.28);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, tmp.copy(dark).lerp(lit, Math.min(1, f * 1.3)));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <group ref={group} scale={mobile ? 0.85 : 1}>
      <instancedMesh ref={mesh} args={[undefined, undefined, base.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial metalness={0.9} roughness={0.28} envMapIntensity={1.2} />
      </instancedMesh>
      <mesh>
        <boxGeometry args={[3.1, 3.1, 3.1]} />
        <meshBasicMaterial visible={false} />
        <Edges color="#3a3f58" threshold={1} />
      </mesh>
    </group>
  );
}

export default function AboutScene({ onReady }: { onReady?: () => void }) {
  return (
    <Stage onReady={onReady} camera={{ position: [0, 0, 7.2], fov: 38 }}>
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 5, 5]} intensity={1.2} color="#cfd6ff" />
      <pointLight position={[-4, -2, 3]} intensity={12} color={colors.accent} distance={12} />
      <Studio intensity={0.9} />
      <Lattice />
    </Stage>
  );
}
