'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CustomShaderMaterial from 'three-custom-shader-material';
import { fbm3D, simplexNoise3D } from './materials/noise.glsl';

/**
 * The hero object — ROADMAP §P10.4.
 *
 * The form is the site's thesis rendered literally. The subject's engineering
 * position is that probabilistic systems must be constrained by deterministic
 * ones ("Models hallucinate. Types and tests don't."), and every project in the
 * portfolio applies it: a hardcoded emergency gate in front of a model, a
 * scoring engine the model may only narrate, a playbook that writes the
 * destructive command so the model cannot.
 *
 * So: a turbulent noise-displaced mass (probabilistic, never still) held inside
 * a rigid geodesic cage (deterministic, exactly repeatable). The cage does not
 * deform. The mass never escapes it. That is the whole argument, and it is the
 * reason this is not just a spinning blob.
 *
 * Per §2.7 the render loop belongs to useFrame; GSAP is allowed to tween the
 * plain uniform object this reads, but never to drive the frame.
 */

interface HeroSceneProps {
  /** Pointer position in normalised device coordinates, damped by the caller. */
  readonly pointer: React.RefObject<{ x: number; y: number }>;
  readonly accent: string;
}

const vertexShader = /* glsl */ `
${simplexNoise3D}
${fbm3D}

uniform float uTime;
uniform float uDisplacement;
uniform float uTurbulence;

varying float vDisplace;
varying vec3 vObjectNormal;

void main() {
  // Sample the field slightly along the normal so the displacement reads as
  // the surface being pushed by something, rather than the vertices sliding.
  vec3 samplePoint = position * uTurbulence;
  float noise = fbm(samplePoint, uTime * 0.22);

  vDisplace = noise;
  vObjectNormal = normal;

  // csm_Position is three-custom-shader-material's hook into Three's own
  // vertex stage. Writing here keeps Three's lighting, shadow and fog code
  // intact — the alternative is hand-writing a fully lit shader and losing
  // all of it, which is a lot of work to end up somewhere worse.
  csm_Position = position + normal * noise * uDisplacement;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 uAccent;
uniform vec3 uBase;

varying float vDisplace;
varying vec3 vObjectNormal;

void main() {
  // Ridged remap: the accent concentrates in the creases where the field
  // folds, so the colour describes the geometry instead of washing over it.
  float ridge = smoothstep(0.05, 0.62, abs(vDisplace));
  vec3 colour = mix(uBase, uAccent, ridge);

  // A faint rim term keeps the silhouette legible against the near-black
  // ground once bloom lifts the mid-tones.
  float rim = pow(1.0 - abs(dot(normalize(vObjectNormal), vec3(0.0, 0.0, 1.0))), 2.0);
  colour += uAccent * rim * 0.18;

  csm_DiffuseColor = vec4(colour, 1.0);
}
`;

export function HeroScene({ pointer, accent }: HeroSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const massRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.LineSegments>(null);

  /**
   * R8 — every GPU resource is created in useMemo and disposed in the matching
   * cleanup. Dropping a JS reference does not free GPU memory; only dispose()
   * does. With scenes swapping on scroll this is the difference between a
   * stable session and one that dies after ten minutes.
   */
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDisplacement: { value: 0.34 },
      uTurbulence: { value: 1.15 },
      uAccent: { value: new THREE.Color(accent) },
      uBase: { value: new THREE.Color('#0d0d12') },
    }),
    [accent],
  );

  // Full geometry detail — this is the FULL path and §1.4 forbids reducing it
  // for a weaker device's benefit. Detail 64 on an icosahedron is ~40k
  // triangles, which is nothing for a desktop GPU and everything for the
  // smoothness of the displaced surface.
  const massGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.32, 64), []);
  const cageGeometry = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.92, 2);
    const wireframe = new THREE.WireframeGeometry(base);
    // The source geometry was only needed to derive the edge list.
    base.dispose();
    return wireframe;
  }, []);

  // The matching half of the useMemo above. R8's acceptance criterion is that
  // mounting and unmounting twenty times returns renderer.info.memory to
  // baseline, and that only holds if every created resource is disposed here.
  useEffect(
    () => () => {
      massGeometry.dispose();
      cageGeometry.dispose();
    },
    [massGeometry, cageGeometry],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    const target = pointer.current ?? { x: 0, y: 0 };

    // The cage counter-rotates against the mass. Two rigid bodies moving at
    // different rates read as a mechanism; one spinning object reads as a
    // screensaver.
    if (cageRef.current) {
      cageRef.current.rotation.y += delta * 0.055;
      cageRef.current.rotation.x = Math.sin(t * 0.16) * 0.09;
    }
    if (massRef.current) {
      massRef.current.rotation.y -= delta * 0.028;
    }

    // Pointer parallax applied to the group, layered *under* OrbitControls
    // rather than fighting it: OrbitControls owns the camera, this tilts the
    // subject, so the two compose instead of cancelling.
    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        target.y * 0.13,
        delta * 2.4,
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -target.x * 0.09,
        delta * 2.4,
      );
    }
  });

  return (
    <group ref={groupRef} dispose={null}>
      {/* The probabilistic mass — never the same frame twice. */}
      <mesh ref={massRef} geometry={massGeometry} castShadow receiveShadow>
        <CustomShaderMaterial
          baseMaterial={THREE.MeshStandardMaterial}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          metalness={0.86}
          roughness={0.28}
          envMapIntensity={0.9}
          flatShading={false}
        />
      </mesh>

      {/* The deterministic cage — exact, rigid, and it never deforms. */}
      <lineSegments ref={cageRef} geometry={cageGeometry}>
        <lineBasicMaterial
          color={accent}
          transparent
          opacity={0.26}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}
