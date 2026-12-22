"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type ShowcaseSceneId = "kronos-audio" | "veloce-quant" | "starlight-chapter";

interface StageSceneProps {
  sceneId: ShowcaseSceneId;
  accentHex: string;
  dragRef: React.MutableRefObject<{ isDragging: boolean; rotX: number; rotY: number; lastX: number; lastY: number }>;
}

function KronosSpatialPlatter({ accentHex }: { accentHex: string }) {
  const platterRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const armRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (platterRef.current) {
      platterRef.current.rotation.y += dt * 0.7;
    }
    if (pulseRingRef.current) {
      const s = 1 + Math.sin(t * 2.5) * 0.06;
      pulseRingRef.current.scale.set(s, s, 1);
    }
    if (armRef.current) {
      armRef.current.rotation.y = -0.35 + Math.sin(t * 0.7) * 0.05;
    }
  });

  return (
    <group rotation={[0.38, 0.25, 0]}>
      {/* Obsidian chassis */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[2.5, 0.22, 1.9]} />
        <meshPhysicalMaterial color="#0b0d12" metalness={0.85} roughness={0.18} clearcoat={1} />
      </mesh>
      {/* Brushed titanium rotating platter */}
      <group ref={platterRef} position={[-0.22, 0.0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.78, 0.82, 0.1, 64]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.02, 64]} />
          <meshPhysicalMaterial color="#09090b" metalness={0.6} roughness={0.22} clearcoat={1} />
        </mesh>
        <mesh ref={pulseRingRef} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.014, 12, 64]} />
          <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 24]} />
          <meshStandardMaterial color="#f4f4f5" metalness={0.98} roughness={0.1} />
        </mesh>
      </group>
      {/* Tonearm assembly */}
      <mesh ref={armRef} position={[0.85, 0.06, -0.45]}>
        <boxGeometry args={[0.07, 0.07, 1.15]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}

function VeloceCubeMatrix({ accentHex }: { accentHex: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const cubes = useMemo(() => {
    const arr: { pos: [number, number, number]; phase: number; highlight: boolean }[] = [];
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        arr.push({
          pos: [x * 0.56, 0, z * 0.56],
          phase: (x + 1) * 0.65 + (z + 1) * 0.55,
          highlight: x === 0 && z === 0 || (Math.abs(x) + Math.abs(z) === 2),
        });
      }
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.25;
    groupRef.current.children.forEach((child, i) => {
      const c = cubes[i];
      if (!c) return;
      child.position.y = Math.sin(t * 2.1 + c.phase) * 0.28;
      child.scale.y = 1 + (Math.sin(t * 2.1 + c.phase) + 1) * 0.45;
    });
  });

  return (
    <group ref={groupRef} rotation={[0.42, 0.5, 0]}>
      {cubes.map((c, idx) => (
        <mesh key={idx} position={c.pos}>
          <boxGeometry args={[0.38, 0.48, 0.38]} />
          <meshPhysicalMaterial
            color={c.highlight ? accentHex : "#18181b"}
            emissive={c.highlight ? accentHex : "#000000"}
            emissiveIntensity={c.highlight ? 0.65 : 0}
            metalness={0.88}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function TitaniumGiftGalaxy({ accentHex }: { accentHex: string }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starCoords = useMemo(() => {
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 0.4;
      const r = 1.0 + (i % 15) * 0.07;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.sin(i * 1.9) * 0.28;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.45;
      coreRef.current.scale.setScalar(0.88 + Math.sin(t * 2.2) * 0.06);
    }
    if (ringARef.current) ringARef.current.rotation.z += dt * 0.5;
    if (ringBRef.current) ringBRef.current.rotation.y -= dt * 0.6;
    if (starsRef.current) starsRef.current.rotation.y += dt * 0.22;
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <torusKnotGeometry args={[0.48, 0.16, 128, 24]} />
        <meshPhysicalMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={0.45}
          metalness={0.92}
          roughness={0.08}
          clearcoat={1}
          iridescence={1}
        />
      </mesh>
      <mesh ref={ringARef} rotation={[Math.PI / 3.2, 0.3, 0]}>
        <torusGeometry args={[1.18, 0.018, 16, 96]} />
        <meshStandardMaterial color="#f4f4f5" metalness={0.95} roughness={0.14} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-Math.PI / 3.2, -0.3, 0.4]}>
        <torusGeometry args={[1.38, 0.012, 16, 96]} />
        <meshStandardMaterial color={accentHex} emissive={accentHex} emissiveIntensity={1.2} />
      </mesh>
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starCoords, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.03} color="#ffffff" transparent opacity={0.75} sizeAttenuation />
      </points>
    </group>
  );
}

function StageContent({ sceneId, accentHex, dragRef }: StageSceneProps) {
  const wrapperRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!wrapperRef.current) return;
    const dt = Math.min(delta, 0.05);
    wrapperRef.current.rotation.y = THREE.MathUtils.lerp(wrapperRef.current.rotation.y, dragRef.current.rotY, dt * 8);
    wrapperRef.current.rotation.x = THREE.MathUtils.lerp(wrapperRef.current.rotation.x, dragRef.current.rotX, dt * 8);
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={2.6} color={accentHex} />
      <group ref={wrapperRef}>
        {sceneId === "kronos-audio" && <KronosSpatialPlatter accentHex={accentHex} />}
        {sceneId === "veloce-quant" && <VeloceCubeMatrix accentHex={accentHex} />}
        {sceneId === "starlight-chapter" && <TitaniumGiftGalaxy accentHex={accentHex} />}
      </group>
    </>
  );
}

export default function SpatialLabCanvas({
  sceneId,
  accentHex,
}: {
  sceneId: ShowcaseSceneId;
  accentHex: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [canWebGL, setCanWebGL] = useState(false);
  const envCleanupRef = useRef<(() => void) | null>(null);
  const dragRef = useRef({ isDragging: false, rotX: 0.05, rotY: 0.2, lastX: 0, lastY: 0 });

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) || c.getContext("webgl");
      setCanWebGL(Boolean(gl));
    } catch {
      setCanWebGL(false);
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (envCleanupRef.current) envCleanupRef.current();
    };
  }, []);

  if (!canWebGL) {
    return (
      <div ref={containerRef} className="flex h-full w-full items-center justify-center">
        <div
          className="h-44 w-44 rounded-3xl border border-white/15 bg-white/[0.04]"
          style={{ boxShadow: `0 0 70px ${accentHex}44` }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      onPointerDown={(e) => {
        dragRef.current.isDragging = true;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.isDragging) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.rotY += dx * 0.012;
        dragRef.current.rotX = THREE.MathUtils.clamp(dragRef.current.rotX + dy * 0.012, -0.8, 0.8);
      }}
      onPointerUp={() => {
        dragRef.current.isDragging = false;
      }}
      onPointerCancel={() => {
        dragRef.current.isDragging = false;
      }}
      onPointerLeave={() => {
        dragRef.current.isDragging = false;
      }}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.2, 4.1], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          try {
            const pmrem = new THREE.PMREMGenerator(gl);
            const room = new RoomEnvironment();
            const rt = pmrem.fromScene(room, 0.04);
            scene.environment = rt.texture;
            scene.environmentIntensity = 0.8;
            envCleanupRef.current = () => {
              rt.dispose();
              room.dispose();
              pmrem.dispose();
            };
          } catch {
            // Optional env fallback
          }
        }}
      >
        <StageContent sceneId={sceneId} accentHex={accentHex} dragRef={dragRef} />
      </Canvas>
    </div>
  );
}
