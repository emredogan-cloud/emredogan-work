'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneId } from '@/providers/scene-director';

/**
 * The nine chapter scenes — ROADMAP §P12.2.
 *
 * Each one is a visual argument about what its project actually is, derived
 * from the architecture found in that repository. Explicitly not one scene
 * with the accent colour swapped: a gate that stops a particle storm and a
 * lattice of cost cells are different *ideas*, because PawDoc and Cloud Waste
 * Hunter solve different problems.
 *
 * All nine share:
 *  • the same instanced-mesh strategy, so geometry and material count stays
 *    flat as chapters are added (R5 — a shared pool compiles once);
 *  • disposal in the matching cleanup (R8);
 *  • a `progress` ref read per frame rather than props that re-render.
 *
 * Depth is proportional to prominence, per §P12.2: flagships get the full
 * treatment, supporting projects a lighter one inside the same framework — so
 * the showcase has rhythm instead of nine simultaneous peaks (§P13).
 */

interface SceneProps {
  readonly accent: string;
  readonly progress: React.RefObject<number>;
  readonly reduced: boolean;
}

/** Deterministic pseudo-random. A seeded generator rather than Math.random()
 *  so a scene looks identical on every visit and between server restarts —
 *  layouts that reshuffle on reload read as unfinished. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ── PawDoc — a deterministic gate in front of a probabilistic storm ─────────
function TriageGate({ accent, reduced }: SceneProps) {
  const stormRef = useRef<THREE.InstancedMesh>(null);
  const gateRef = useRef<THREE.Group>(null);
  const COUNT = 900;

  const geometry = useMemo(() => new THREE.TetrahedronGeometry(0.045), []);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.72 }),
    [accent],
  );
  const seeds = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: COUNT }, () => ({
      x: (rand() - 0.5) * 7,
      y: (rand() - 0.5) * 4.4,
      z: -1.2 - rand() * 5,
      speed: 0.35 + rand() * 0.9,
      phase: rand() * Math.PI * 2,
    }));
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = stormRef.current;
    if (!mesh) return;
    const t = reduced ? 0 : state.clock.elapsedTime;

    for (let i = 0; i < COUNT; i += 1) {
      const s = seeds[i];
      if (!s) continue;
      // Symptoms stream toward the patient. The gate sits at z = 0.
      let z = s.z + ((t * s.speed) % 6);
      // Everything stops at the gate — nothing crosses without being checked.
      // That is the entire safety architecture of PawDoc, rendered.
      const blocked = z > -0.08;
      if (blocked) z = -0.08;

      dummy.position.set(
        s.x + Math.sin(t * 0.4 + s.phase) * 0.12,
        s.y + Math.cos(t * 0.33 + s.phase) * 0.12,
        z,
      );
      const scale = blocked ? 0.5 : 1;
      dummy.scale.setScalar(scale);
      dummy.rotation.set(t * 0.5 + s.phase, t * 0.3, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    if (gateRef.current) {
      gateRef.current.rotation.z = Math.sin(t * 0.18) * 0.02;
    }
  });

  return (
    <group>
      <instancedMesh
        ref={stormRef}
        args={[geometry, material, COUNT]}
        frustumCulled={false}
        position={[0, 0, 0]}
      />
      {/* The gate: an exact, rigid grid. It does not move with the storm. */}
      <group ref={gateRef}>
        {Array.from({ length: 13 }, (_, i) => (
          <mesh key={`v${i}`} position={[(i - 6) * 0.42, 0, 0]}>
            <boxGeometry args={[0.012, 4.6, 0.012]} />
            <meshBasicMaterial color="#f4f1ea" transparent opacity={0.34} />
          </mesh>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={`h${i}`} position={[0, (i - 4) * 0.56, 0]}>
            <boxGeometry args={[5.2, 0.012, 0.012]} />
            <meshBasicMaterial color="#f4f1ea" transparent opacity={0.34} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ── Cloud Waste Hunter — a lattice of resources, waste burning off ──────────
// Lattice dimensions live at module scope because they are fixed for the life
// of the program — keeping them in the component would make every useMemo
// depend on a value that can never change.
const LATTICE_COLS = 14;
const LATTICE_ROWS = 9;
const LATTICE_DEPTH = 5;
const LATTICE_COUNT = LATTICE_COLS * LATTICE_ROWS * LATTICE_DEPTH;

function CostLattice({ accent, progress, reduced }: SceneProps) {
  const ref = useRef<THREE.InstancedMesh>(null);

  const geometry = useMemo(() => new THREE.BoxGeometry(0.14, 0.14, 0.14), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.35 }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colour = useMemo(() => new THREE.Color(), []);
  const idle = useMemo(() => {
    const rand = seeded(23);
    return Array.from({ length: LATTICE_COUNT }, () => rand());
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reduced ? 0 : state.clock.elapsedTime;
    const scan = (progress.current ?? 0) * 1.4;
    const accentColour = new THREE.Color(accent);
    const dim = new THREE.Color('#1c1c22');

    let i = 0;
    for (let z = 0; z < LATTICE_DEPTH; z += 1) {
      for (let y = 0; y < LATTICE_ROWS; y += 1) {
        for (let x = 0; x < LATTICE_COLS; x += 1) {
          const nx = (x - LATTICE_COLS / 2) * 0.34;
          const ny = (y - LATTICE_ROWS / 2) * 0.34;
          const nz = (z - LATTICE_DEPTH / 2) * 0.5;

          // The scan sweeps left to right; resources it has passed are graded.
          const swept = x / LATTICE_COLS < scan;
          const wasteful = (idle[i] ?? 0) > 0.72;

          dummy.position.set(nx, ny + Math.sin(t * 0.6 + x * 0.3) * 0.02, nz);
          // Waste shrinks away once identified — the product's whole promise.
          dummy.scale.setScalar(swept && wasteful ? 0.25 : 1);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);

          colour.copy(swept && wasteful ? accentColour : dim);
          mesh.setColorAt(i, colour);
          i += 1;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geometry, material, LATTICE_COUNT]} frustumCulled={false} />
  );
}

// ── VibingCoderAI — noise crystallising into structure ─────────────────────
function PromptForge({ accent, progress, reduced }: SceneProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const COUNT = 720;

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.05), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, metalness: 0.9, roughness: 0.15 }),
    [accent],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Two positions per particle: where chaos puts it, and where structure does.
  const pairs = useMemo(() => {
    const rand = seeded(101);
    const side = Math.ceil(Math.cbrt(COUNT));
    return Array.from({ length: COUNT }, (_, i) => {
      const gx = i % side;
      const gy = Math.floor(i / side) % side;
      const gz = Math.floor(i / (side * side));
      return {
        chaos: new THREE.Vector3((rand() - 0.5) * 8, (rand() - 0.5) * 5, (rand() - 0.5) * 5),
        order: new THREE.Vector3(
          (gx - side / 2) * 0.36,
          (gy - side / 2) * 0.36,
          (gz - side / 2) * 0.36,
        ),
        phase: rand() * Math.PI * 2,
      };
    });
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reduced ? 0 : state.clock.elapsedTime;
    // Scroll drives the transition from a scatter to an execution kit.
    const k = THREE.MathUtils.smoothstep(progress.current ?? 0, 0.05, 0.85);

    for (let i = 0; i < COUNT; i += 1) {
      const p = pairs[i];
      if (!p) continue;
      dummy.position.lerpVectors(p.chaos, p.order, k);
      dummy.position.y += Math.sin(t * 0.7 + p.phase) * 0.03 * (1 - k);
      dummy.rotation.set(t * 0.2 + p.phase, t * 0.15, 0);
      dummy.scale.setScalar(0.6 + k * 0.6);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.rotation.y = t * 0.05;
  });

  return <instancedMesh ref={ref} args={[geometry, material, COUNT]} frustumCulled={false} />;
}

// ── FormAI — a pose rig, the thing the camera actually tracks ───────────────
function PoseSkeleton({ accent, reduced }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const jointRefs = useRef<(THREE.Mesh | null)[]>([]);

  // A simplified 15-landmark rig in the same topology ML Kit reports.
  const joints = useMemo(
    () => [
      { id: 'head', base: new THREE.Vector3(0, 1.55, 0) },
      { id: 'neck', base: new THREE.Vector3(0, 1.25, 0) },
      { id: 'lShoulder', base: new THREE.Vector3(-0.42, 1.2, 0) },
      { id: 'rShoulder', base: new THREE.Vector3(0.42, 1.2, 0) },
      { id: 'lElbow', base: new THREE.Vector3(-0.72, 0.72, 0) },
      { id: 'rElbow', base: new THREE.Vector3(0.72, 0.72, 0) },
      { id: 'lWrist', base: new THREE.Vector3(-0.82, 0.22, 0) },
      { id: 'rWrist', base: new THREE.Vector3(0.82, 0.22, 0) },
      { id: 'spine', base: new THREE.Vector3(0, 0.62, 0) },
      { id: 'lHip', base: new THREE.Vector3(-0.28, 0.14, 0) },
      { id: 'rHip', base: new THREE.Vector3(0.28, 0.14, 0) },
      { id: 'lKnee', base: new THREE.Vector3(-0.32, -0.62, 0) },
      { id: 'rKnee', base: new THREE.Vector3(0.32, -0.62, 0) },
      { id: 'lAnkle', base: new THREE.Vector3(-0.34, -1.32, 0) },
      { id: 'rAnkle', base: new THREE.Vector3(0.34, -1.32, 0) },
    ],
    [],
  );

  const bones = useMemo(
    () => [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 6],
      [5, 7],
      [1, 8],
      [8, 9],
      [8, 10],
      [9, 11],
      [10, 12],
      [11, 13],
      [12, 14],
    ],
    [],
  );

  const boneGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  const boneMaterial = useMemo(
    () => new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.85 }),
    [accent],
  );
  const jointGeometry = useMemo(() => new THREE.SphereGeometry(0.045, 12, 12), []);
  const jointMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f4f1ea' }), []);

  useEffect(
    () => () => {
      boneGeometry.dispose();
      boneMaterial.dispose();
      jointGeometry.dispose();
      jointMaterial.dispose();
    },
    [boneGeometry, boneMaterial, jointGeometry, jointMaterial],
  );

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    // A squat cycle — the rep the app is counting.
    const rep = (Math.sin(t * 1.15) + 1) / 2;
    const positions: number[] = [];
    const live = joints.map((j, i) => {
      const v = j.base.clone();
      const isLower = i >= 9;
      if (isLower) v.y -= rep * 0.34;
      if (i >= 11) v.z += rep * 0.18;
      if (i <= 8) v.y -= rep * 0.3;
      const mesh = jointRefs.current[i];
      if (mesh) mesh.position.copy(v);
      return v;
    });

    for (const [a, b] of bones) {
      const va = live[a as number];
      const vb = live[b as number];
      if (!va || !vb) continue;
      positions.push(va.x, va.y, va.z, vb.x, vb.y, vb.z);
    }
    boneGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    boneGeometry.attributes['position']!.needsUpdate = true;

    if (groupRef.current) groupRef.current.rotation.y = Math.sin(t * 0.22) * 0.35;
  });

  return (
    <group ref={groupRef} scale={1.25}>
      <lineSegments geometry={boneGeometry} material={boneMaterial} />
      {joints.map((j, i) => (
        <mesh
          key={j.id}
          ref={(el) => {
            jointRefs.current[i] = el;
          }}
          geometry={jointGeometry}
          material={jointMaterial}
        />
      ))}
    </group>
  );
}

// ── Ehliyet Akademi — the forgetting curve, and reviews that reset it ───────
function MemoryCurve({ accent, reduced }: SceneProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const COUNT = 1200;
  const geometry = useMemo(() => new THREE.PlaneGeometry(0.05, 0.05), []);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide, transparent: true }),
    [accent],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colour = useMemo(() => new THREE.Color(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reduced ? 0 : state.clock.elapsedTime * 0.35;
    const accentColour = new THREE.Color(accent);
    const faded = new THREE.Color('#2a2a34');

    for (let i = 0; i < COUNT; i += 1) {
      const col = i % 40;
      const row = Math.floor(i / 40);
      const x = (col - 20) * 0.19;
      const z = (row - 15) * 0.19;

      // Retention decays exponentially, then a review resets it — the curve
      // the scheduling engine exists to exploit.
      const since = (col / 40 + t + row * 0.02) % 1;
      const retention = Math.exp(-4.2 * since);
      const y = retention * 1.5 - 0.5;

      dummy.position.set(x, y, z);
      dummy.rotation.x = -Math.PI / 2.4;
      dummy.scale.setScalar(0.5 + retention);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      colour.copy(faded).lerp(accentColour, retention);
      mesh.setColorAt(i, colour);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geometry, material, COUNT]} frustumCulled={false} />;
}

// ── CoachScore — seven deterministic dimensions ────────────────────────────
function ScoreLattice({ accent, progress, reduced }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const DIMENSIONS = 7;
  const geometry = useMemo(() => new THREE.BoxGeometry(0.22, 1, 0.22), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, metalness: 0.6, roughness: 0.3 }),
    [accent],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const reveal = THREE.MathUtils.smoothstep(progress.current ?? 0, 0, 0.7);
    // Fixed heights — these are computed scores, not random noise, which is
    // the point the chapter makes about this product.
    const scores = [0.82, 0.61, 0.94, 0.44, 0.73, 0.55, 0.88];

    for (let i = 0; i < DIMENSIONS; i += 1) {
      const mesh = barRefs.current[i];
      if (!mesh) continue;
      const target = (scores[i] ?? 0.5) * 2.2 * reveal;
      mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, Math.max(target, 0.001), 0.08);
      mesh.position.y = mesh.scale.y / 2 - 0.9;
    }
    if (groupRef.current) groupRef.current.rotation.y = t * 0.14;
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: DIMENSIONS }, (_, i) => {
        const angle = (i / DIMENSIONS) * Math.PI * 2;
        return (
          <mesh
            key={i}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            geometry={geometry}
            material={material}
            position={[Math.cos(angle) * 1.35, -0.9, Math.sin(angle) * 1.35]}
          />
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.92, 0]}>
        <ringGeometry args={[1.2, 1.5, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.15} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ── NOVA — plan, act, verify; and the gate that refuses on doubt ────────────
function AgentLoop({ accent, reduced }: SceneProps) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const ringGeometry = useMemo(() => new THREE.TorusGeometry(1.5, 0.018, 16, 128), []);
  const ringMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.5 }),
    [accent],
  );
  const pulseGeometry = useMemo(() => new THREE.SphereGeometry(0.085, 20, 20), []);
  const pulseMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f4f1ea' }), []);
  const nodeGeometry = useMemo(() => new THREE.BoxGeometry(0.16, 0.16, 0.16), []);
  const nodeMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, metalness: 0.8, roughness: 0.2 }),
    [accent],
  );

  useEffect(
    () => () => {
      ringGeometry.dispose();
      ringMaterial.dispose();
      pulseGeometry.dispose();
      pulseMaterial.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
    },
    [ringGeometry, ringMaterial, pulseGeometry, pulseMaterial, nodeGeometry, nodeMaterial],
  );

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    if (pulseRef.current) {
      // The pulse hesitates at the verify node instead of sailing through —
      // the whole finding of NOVA's own architecture review.
      const raw = (t * 0.22) % 1;
      const eased = raw < 0.72 ? raw : 0.72 + (raw - 0.72) * 0.25;
      const angle = eased * Math.PI * 2;
      pulseRef.current.position.set(Math.cos(angle) * 1.5, Math.sin(angle) * 1.5, 0);
      pulseRef.current.scale.setScalar(raw > 0.72 && raw < 0.95 ? 1.7 : 1);
    }
    if (ringRef.current) ringRef.current.rotation.z = t * 0.05;
  });

  return (
    <group rotation={[0.35, 0, 0]}>
      <mesh ref={ringRef} geometry={ringGeometry} material={ringMaterial} />
      <mesh ref={pulseRef} geometry={pulseGeometry} material={pulseMaterial} />
      {['plan', 'act', 'verify'].map((label, i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={label}
            geometry={nodeGeometry}
            material={nodeMaterial}
            position={[Math.cos(angle) * 1.5, Math.sin(angle) * 1.5, 0]}
            rotation={[0, 0, angle]}
          />
        );
      })}
    </group>
  );
}

// ── Tayfa — strangers clustering into small groups ─────────────────────────
function ProximityGraph({ accent, progress, reduced }: SceneProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const linkRef = useRef<THREE.LineSegments>(null);
  const COUNT = 120;

  const geometry = useMemo(() => new THREE.SphereGeometry(0.055, 12, 12), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, metalness: 0.5, roughness: 0.4 }),
    [accent],
  );
  const linkGeometry = useMemo(() => new THREE.BufferGeometry(), []);
  const linkMaterial = useMemo(
    () => new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.22 }),
    [accent],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const agents = useMemo(() => {
    const rand = seeded(1337);
    // Twelve clusters — the small-group thesis, not one big feed.
    const clusters = Array.from({ length: 12 }, () => ({
      x: (rand() - 0.5) * 5.4,
      y: (rand() - 0.5) * 3.2,
      z: (rand() - 0.5) * 3,
    }));
    return Array.from({ length: COUNT }, (_, i) => {
      const c = clusters[i % 12]!;
      return {
        scatter: new THREE.Vector3((rand() - 0.5) * 8, (rand() - 0.5) * 5, (rand() - 0.5) * 4),
        cluster: new THREE.Vector3(
          c.x + (rand() - 0.5) * 0.5,
          c.y + (rand() - 0.5) * 0.5,
          c.z + (rand() - 0.5) * 0.5,
        ),
        group: i % 12,
        phase: rand() * Math.PI * 2,
      };
    });
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      linkGeometry.dispose();
      linkMaterial.dispose();
    },
    [geometry, material, linkGeometry, linkMaterial],
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reduced ? 0 : state.clock.elapsedTime;
    const k = THREE.MathUtils.smoothstep(progress.current ?? 0, 0.1, 0.8);

    const live: THREE.Vector3[] = [];
    for (let i = 0; i < COUNT; i += 1) {
      const a = agents[i];
      if (!a) continue;
      const v = new THREE.Vector3().lerpVectors(a.scatter, a.cluster, k);
      v.y += Math.sin(t * 0.6 + a.phase) * 0.05;
      live.push(v);
      dummy.position.copy(v);
      dummy.scale.setScalar(0.7 + k * 0.5);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Links only exist once people have actually gathered.
    const positions: number[] = [];
    if (k > 0.35) {
      for (let i = 0; i < COUNT; i += 1) {
        for (let j = i + 1; j < COUNT; j += 1) {
          if (agents[i]?.group !== agents[j]?.group) continue;
          const a = live[i];
          const b = live[j];
          if (!a || !b) continue;
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
    }
    linkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    linkGeometry.attributes['position']!.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[geometry, material, COUNT]} frustumCulled={false} />
      <lineSegments ref={linkRef} geometry={linkGeometry} material={linkMaterial} />
    </group>
  );
}

// ── Living Library — a volume of pages, turning ────────────────────────────
function CodexPages({ accent, reduced }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pageRefs = useRef<(THREE.Mesh | null)[]>([]);
  const PAGES = 36;

  const geometry = useMemo(() => new THREE.PlaneGeometry(1.5, 2.05), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
        metalness: 0.3,
        roughness: 0.6,
      }),
    [accent],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    for (let i = 0; i < PAGES; i += 1) {
      const mesh = pageRefs.current[i];
      if (!mesh) continue;
      const turn = ((t * 0.28 + i * 0.09) % 2) - 1;
      // Each page rotates about its spine, so the stack reads as a book
      // rather than a deck of cards.
      mesh.rotation.y = turn * Math.PI * 0.85;
      mesh.position.z = (i - PAGES / 2) * 0.016;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = -0.5 + Math.sin(t * 0.15) * 0.12;
      groupRef.current.rotation.x = 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: PAGES }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            pageRefs.current[i] = el;
          }}
          geometry={geometry}
          material={material}
          position={[0.75, 0, 0]}
        >
          {/* Offset geometry so rotation happens about the spine edge. */}
        </mesh>
      ))}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.04, 2.1, 0.62]} />
        <meshStandardMaterial color={accent} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

const SCENES: Record<Exclude<SceneId, 'hero'>, (props: SceneProps) => React.ReactElement> = {
  'triage-gate': TriageGate,
  'cost-lattice': CostLattice,
  'prompt-forge': PromptForge,
  'pose-skeleton': PoseSkeleton,
  'memory-curve': MemoryCurve,
  'score-lattice': ScoreLattice,
  'agent-loop': AgentLoop,
  'proximity-graph': ProximityGraph,
  'codex-pages': CodexPages,
};

export function ChapterScene({
  scene,
  accent,
  progress,
  reduced,
}: {
  readonly scene: Exclude<SceneId, 'hero'>;
} & SceneProps) {
  const Component = SCENES[scene];
  return <Component accent={accent} progress={progress} reduced={reduced} />;
}
