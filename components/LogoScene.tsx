"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Environment, Lightformer, Text3D } from "@react-three/drei";
import * as THREE from "three";
import fontData from "@/assets/fonts/helvetiker_bold.typeface.json";

/**
 * The big 3D "B2G" in the middle of the hero.
 *
 * - On load, the letters rise into place one after another.
 * - Moving the mouse tilts them a little.
 * - Scrolling flips each letter once, and as the sky turns to night the
 *   letters change from dark navy to a glowing yellow, like a sign at night.
 */

type Font = Parameters<typeof Text3D>[0]["font"];
const font = fontData as unknown as Font;

const LETTERS = [
  { char: "B", x: -0.88 },
  { char: "2", x: -0.03 },
  { char: "G", x: 0.82 },
];
/** Measured size of the finished word, in 3D units, before any scaling. */
const WORD_WIDTH = 2.8;
const WORD_HEIGHT = 1.1;
const CAMERA_Z = 11;
const CAMERA_FOV = 35;

const DAY_COLOR = new THREE.Color("#17153f");
const NIGHT_COLOR = new THREE.Color("#ffd540");

// One shared material, so all three letters change colour together.
const material = new THREE.MeshPhysicalMaterial({
  color: DAY_COLOR,
  roughness: 0.22,
  metalness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.15,
  envMapIntensity: 0.55,
  emissive: NIGHT_COLOR,
  emissiveIntensity: 0,
});

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (min: number, max: number, x: number) => {
  const t = clamp01((x - min) / (max - min));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

type Props = {
  /** How far the hero has been scrolled: 0 at the top, 1 at the end. */
  progress: RefObject<number>;
};

function Letters({ progress }: Props) {
  const word = useRef<THREE.Group>(null);
  const letters = useRef<(THREE.Group | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const time = useRef(0);
  const age = useRef(0);
  const reduceMotion = useRef(false);

  useEffect(() => {
    reduceMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const group = word.current;
    if (!group) return;

    const still = reduceMotion.current;
    if (!still) time.current += delta;
    age.current += delta;
    const t = time.current;
    const p = progress.current ?? 0;

    // Size the word from the screen: about half the width on a laptop,
    // most of the width on a phone, and never taller than the sky allows.
    const aspect = state.size.width / state.size.height;
    const halfHeight =
      Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * CAMERA_Z;
    const halfWidth = halfHeight * aspect;
    const span = aspect < 1 ? 0.84 : 0.57;
    const scale = Math.min(
      (halfWidth * 2 * span) / WORD_WIDTH,
      (halfHeight * 2 * 0.36) / WORD_HEIGHT,
    );
    group.scale.setScalar(scale * (1 + p * 0.08));
    // Sit in the middle of the sky, a little above the centre of the screen.
    group.position.y = halfHeight * 0.2 + (still ? 0 : Math.sin(t * 0.8) * 0.06);

    // Mouse tilt.
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      pointer.current.x * 0.28,
      4,
      delta,
    );
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      -pointer.current.y * 0.16,
      4,
      delta,
    );

    letters.current.forEach((letter, i) => {
      if (!letter) return;
      // Entrance: rise from below, one letter after another.
      const arrive = still
        ? 1
        : easeOutCubic(clamp01((age.current - 0.15 - i * 0.14) / 0.9));
      letter.position.y = (arrive - 1) * 2.2;
      letter.scale.setScalar(0.6 + 0.4 * arrive);
      // Scroll: each letter makes one full turn, B first and G last.
      const flip = easeInOutCubic(clamp01(p * 1.7 - i * 0.22));
      letter.rotation.y = flip * Math.PI * 2;
    });

    // Day to night: navy letters become a glowing yellow sign.
    const night = smoothstep(0.38, 0.66, p);
    material.color.lerpColors(DAY_COLOR, NIGHT_COLOR, night);
    material.emissiveIntensity = night * 0.3;
    material.envMapIntensity = 0.55 + night * 0.35;
  });

  return (
    <group ref={word}>
      {LETTERS.map((letter, i) => (
        <group
          key={letter.char}
          position-x={letter.x}
          ref={(node) => {
            letters.current[i] = node;
          }}
        >
          <Center>
            <Text3D
              font={font}
              size={1}
              height={0.42}
              curveSegments={14}
              bevelEnabled
              bevelSize={0.035}
              bevelThickness={0.07}
              bevelSegments={6}
              material={material}
            >
              {letter.char}
            </Text3D>
          </Center>
        </group>
      ))}
    </group>
  );
}

export default function LogoScene({
  progress,
  active,
  onReady,
}: Props & {
  /** False when the hero is off screen, so the 3D stops using the battery. */
  active: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV, near: 1, far: 60 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={onReady}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 8]} intensity={1.3} />
      {/* A tiny built-in studio: bright panels the glossy letters can reflect. */}
      <Environment resolution={256}>
        <mesh scale={50}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#4b4692" side={THREE.BackSide} />
        </mesh>
        <Lightformer
          form="rect"
          intensity={4}
          position={[0, 6, 2]}
          rotation-x={Math.PI / 2}
          scale={[14, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          position={[-7, 1, 3]}
          rotation-y={Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          position={[7, 0, 3]}
          rotation-y={-Math.PI / 2}
          scale={[8, 3, 1]}
        />
      </Environment>
      <Letters progress={progress} />
    </Canvas>
  );
}
