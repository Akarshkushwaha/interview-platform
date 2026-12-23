"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface Palette {
  plate: string;
  body: string;
  line: string;
  cap: string;
  /** Light bounced back up from the sheet. */
  bounce: string;
}
const DARK: Palette = { plate: "#1A3F46", body: "#34717B", line: "#9DB5B1", cap: "#E6EDE4", bounce: "#1A3F46" };
const LIGHT: Palette = { plate: "#D6E0D6", body: "#F1F5EF", line: "#0E2A2F", cap: "#1B4047", bounce: "#B2C2B8" };
const VERMILION = "#F0492E";
const MARIGOLD = "#F2B134";

type V3 = [number, number, number];

interface PartSpec {
  /** Where it sits when assembled. */
  at: V3;
  /** Slice of the overall progress during which it arrives. */
  from: number;
  geometry: () => THREE.BufferGeometry;
  color: (p: Palette) => string;
  edges?: boolean;
}

const box = (w: number, h: number, d: number) => () => new THREE.BoxGeometry(w, h, d);
const drum = (r: number, h: number) => () => new THREE.CylinderGeometry(r, r, h, 48);

const services: V3[] = [
  [0.4, 0, -2.2],
  [0.4, 0, 0],
  [0.4, 0, 2.2],
];

const PARTS: PartSpec[] = [
  // Client: a screen on a foot, facing the reader
  { at: [-4, 0.15, 0], from: 0, geometry: box(0.8, 0.3, 0.6), color: (p) => p.body },
  { at: [-4, 0.95, 0], from: 0, geometry: box(1.8, 1.3, 0.16), color: (p) => p.cap },
  { at: [-4, 0.95, 0.09], from: 0, geometry: box(1.54, 1.04, 0.04), color: (p) => p.body },
  // Load balancer: a hexagonal turret, the one vermilion part
  { at: [-1.8, 0.65, 0], from: 0.08, geometry: () => new THREE.CylinderGeometry(0.72, 0.86, 1.3, 6), color: () => VERMILION },
  { at: [-1.8, 1.42, 0], from: 0.12, geometry: () => new THREE.CylinderGeometry(0.4, 0.4, 0.24, 6), color: (p) => p.cap },
  // Services: stacked trays
  ...services.flatMap(([x, , z], i): PartSpec[] =>
    [0, 1, 2].map((tray) => ({
      at: [x, 0.22 + tray * 0.46, z],
      from: 0.22 + i * 0.07 + tray * 0.03,
      geometry: box(1.35, 0.36, 1.35),
      color: (p) => (tray === 2 ? p.cap : p.body),
    }))
  ),
  // Database: three platters
  ...[0, 1, 2].map((i): PartSpec => ({
    at: [3.4, 0.28 + i * 0.6, -1.4],
    from: 0.52 + i * 0.05,
    geometry: drum(0.95, 0.46),
    color: (p) => (i === 1 ? MARIGOLD : p.body),
  })),
  // Queue: a rack of cells
  ...[0, 1, 2, 3, 4].map((i): PartSpec => ({
    at: [2.6 + i * 0.42, 0.42, 2.2],
    from: 0.66 + i * 0.03,
    geometry: box(0.28, 0.72, 0.95),
    color: (p) => (i === 4 ? p.cap : p.body),
  })),
];

const ROUTES: V3[][] = services.map(([x, , z], i) => [
  [-4, 0.12, 0],
  [-1.8, 0.12, 0],
  [-0.9, 0.12, 0],
  [-0.9, 0.12, z],
  [x, 0.12, z],
  [1.9, 0.12, z],
  [1.9, 0.12, i === 2 ? 2.2 : -1.4],
  [3.4, 0.12, i === 2 ? 2.2 : -1.4],
]);

/** The plate's outline, and half-unit squares across its top. */
function gridGeometry() {
  const points: THREE.Vector3[] = [];
  const corners = [[-5.2, 3.5], [5.2, 3.5], [5.2, -3.5], [-5.2, -3.5]];
  corners.forEach(([x, z], i) => {
    const [nextX, nextZ] = corners[(i + 1) % 4];
    for (const y of [0.01, -0.26]) points.push(new THREE.Vector3(x, y, z), new THREE.Vector3(nextX, y, nextZ));
    points.push(new THREE.Vector3(x, 0.01, z), new THREE.Vector3(x, -0.26, z));
  });
  for (let x = -5; x <= 5; x += 0.5) points.push(new THREE.Vector3(x, 0.01, -3.5), new THREE.Vector3(x, 0.01, 3.5));
  for (let z = -3; z <= 3; z += 0.5) points.push(new THREE.Vector3(-5.2, 0.01, z), new THREE.Vector3(5.2, 0.01, z));
  return new THREE.BufferGeometry().setFromPoints(points);
}

/** Corners of the plate, and the space above it where parts hang. */
const FRAME: V3[] = [-5.2, 5.2].flatMap((x) => [
  [x, -0.26, -3.5] as V3,
  [x, -0.26, 3.5] as V3,
  [x * 0.8, 3.1, -2.2] as V3,
]);

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ARRIVAL = 0.22;

function Part({ spec, palette, shown }: { spec: PartSpec; palette: Palette; shown: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(spec.geometry, [spec]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 30), [geometry]);
  useEffect(
    () => () => {
      geometry.dispose();
      edges.dispose();
    },
    [geometry, edges]
  );

  useFrame(() => {
    if (!group.current) return;
    const t = ease(clamp((shown.current - spec.from) / ARRIVAL));
    // Before it lands, a part hangs above its place, spread out like an exploded drawing.
    group.current.position.set(spec.at[0], spec.at[1] + (1 - t) * (0.9 + spec.at[1] * 0.85), spec.at[2]);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshLambertMaterial color={spec.color(palette)} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={palette.line} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

function pointOn(route: THREE.Vector3[], lengths: number[], total: number, t: number, out: THREE.Vector3) {
  let distance = t * total;
  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i]) return out.lerpVectors(route[i], route[i + 1], distance / lengths[i]);
    distance -= lengths[i];
  }
  return out.copy(route[route.length - 1]);
}

function Route({ points, index, palette, shown }: { points: V3[]; index: number; palette: Palette; shown: React.RefObject<number> }) {
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const { vectors, lengths, total, line } = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(...p));
    const lengths = vectors.slice(1).map((v, i) => Math.max(1e-6, v.distanceTo(vectors[i])));
    const track = vectors.map((v) => v.clone().setY(0.03));
    const geometry = new THREE.BufferGeometry().setFromPoints(track);
    return { vectors, lengths, total: lengths.reduce((a, b) => a + b, 0), line: new THREE.Line(geometry, new THREE.LineBasicMaterial()) };
  }, [points]);

  useEffect(() => {
    (line.material as THREE.LineBasicMaterial).color.set(palette.line);
  }, [line, palette]);
  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line]
  );

  useFrame(({ clock }) => {
    const built = clamp((shown.current - 0.72) / 0.2);
    packets.current.forEach((mesh, i) => {
      if (!mesh) return;
      const t = (clock.elapsedTime * 0.11 + i * 0.5 + index * 0.17) % 1;
      pointOn(vectors, lengths, total, t, mesh.position);
      mesh.scale.setScalar(built);
      mesh.visible = built > 0;
    });
  });

  return (
    <>
      <primitive object={line} />
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => void (packets.current[i] = m)}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshBasicMaterial color={i ? MARIGOLD : VERMILION} />
        </mesh>
      ))}
    </>
  );
}

function Rig({ children, still, compact }: { children: React.ReactNode; still: boolean; compact: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { camera, size } = useThree();

  useEffect(() => {
    // Read from the window, so the model responds while the cursor is over the text too.
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    // Step back until the plate and the tallest part fit, at every angle the model can turn to.
    const corner = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const fits = () =>
      [-0.36, 0, 0.36].every((turn) =>
        FRAME.every(([x, y, z]) => {
          corner.set(x, y, z).applyAxisAngle(up, turn).project(camera);
          return Math.abs(corner.x) < 0.98 && Math.abs(corner.y) < 0.98;
        })
      );
    for (let reach = 8; reach < 40; reach += 0.25) {
      // Low enough round the side that nothing stands in front of the vermilion part.
      camera.position.set(reach * 0.36, reach * 0.78, reach * 0.88);
      camera.lookAt(0, compact ? 0.35 : 0.6, 0);
      camera.updateMatrixWorld();
      if (fits()) break;
    }
  }, [camera, size, compact]);

  useFrame(({ clock }, delta) => {
    if (!group.current || still) return;
    const targetY = pointer.current.x * 0.28 + Math.sin(clock.elapsedTime * 0.2) * 0.08;
    const targetX = pointer.current.y * 0.1;
    const k = 1 - Math.exp(-delta * 4);
    group.current.rotation.y += (targetY - group.current.rotation.y) * k;
    group.current.rotation.x += (targetX - group.current.rotation.x) * k;
  });
  return <group ref={group}>{children}</group>;
}

function Assembly({ progress, still, compact, palette }: { progress?: React.RefObject<number>; still: boolean; compact: boolean; palette: Palette }) {
  // The displayed amount chases the real one, so a flick of the wheel still reads as assembly.
  const shown = useRef(still ? 1 : 0);
  const grid = useMemo(gridGeometry, []);
  useEffect(() => () => grid.dispose(), [grid]);
  useFrame((_, delta) => {
    if (still) return;
    const target = progress ? progress.current : 1;
    shown.current += (target - shown.current) * (1 - Math.exp(-Math.min(delta, 0.1) * (compact ? 1.4 : 3)));
  });

  return (
    <Rig still={still} compact={compact}>
      <mesh position={[0, -0.13, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.26, 7]} />
        <meshLambertMaterial color={palette.plate} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color={palette.line} transparent opacity={0.2} />
      </lineSegments>
      {PARTS.map((spec, i) => (
        <Part key={i} spec={spec} palette={palette} shown={shown} />
      ))}
      {ROUTES.map((points, i) => (
        <Route key={i} points={points} index={i} palette={palette} shown={shown} />
      ))}
    </Rig>
  );
}

export default function SystemScene({
  progress,
  compact,
  still,
  active,
  onDrawn,
}: {
  progress?: React.RefObject<number>;
  compact: boolean;
  still: boolean;
  active: boolean;
  onDrawn: () => void;
}) {
  const { resolvedTheme } = useTheme();
  const palette = resolvedTheme === "light" ? LIGHT : DARK;
  return (
    <Canvas
      shadows
      // No tone mapping, so vermilion and marigold match the rest of the page.
      flat
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : active ? "always" : "never"}
      camera={{ fov: 34, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      onCreated={onDrawn}
    >
      <hemisphereLight args={["#ffffff", palette.bounce, 1.4]} />
      <directionalLight
        position={[2.5, 9, 5.5]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <Assembly progress={progress} still={still} compact={compact} palette={palette} />
    </Canvas>
  );
}
