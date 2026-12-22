"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Hero3DMode = "core" | "gyro" | "warp";

interface SceneProps {
  mode: Hero3DMode;
  scrollProgress: number;
  mousePos: { x: number; y: number };
  dragStateRef: React.MutableRefObject<{
    isDragging: boolean;
    rotX: number;
    rotY: number;
    velX: number;
    velY: number;
  }>;
  particleCount: number;
}

const MODE_COLORS: Record<Hero3DMode, { primary: string; secondary: string; halo: string }> = {
  core: { primary: "#2997ff", secondary: "#a855f7", halo: "#38bdf8" },
  gyro: { primary: "#30d158", secondary: "#2997ff", halo: "#34d399" },
  warp: { primary: "#c084fc", secondary: "#f43f5e", halo: "#a855f7" },
};

function QuantumMonolith({ mode, scrollProgress, mousePos, dragStateRef, particleCount }: SceneProps) {
  const palette = MODE_COLORS[mode];
  const rootRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const innerPlasmaRef = useRef<THREE.Mesh>(null);
  const wireShellRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const arm = i % 3;
      const angle = i * 0.24 + (arm * Math.PI * 2) / 3;
      const radius = 2.0 + ((i * 7919) % 100) * 0.025;
      const height = Math.sin(i * 1.7) * (0.45 + ((i * 104729) % 100) * 0.01);
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = height;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [particleCount]);

  const floatingShards = useMemo(
    () => [
      { pos: [-2.15, 1.05, -0.4] as [number, number, number], scale: 0.16, rotSpeed: 0.6 },
      { pos: [2.25, -0.85, 0.2] as [number, number, number], scale: 0.19, rotSpeed: -0.5 },
      { pos: [-1.85, -1.25, 0.5] as [number, number, number], scale: 0.13, rotSpeed: 0.75 },
      { pos: [1.95, 1.15, -0.6] as [number, number, number], scale: 0.15, rotSpeed: -0.65 },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speedMult = mode === "warp" ? 2.1 : mode === "gyro" ? 1.45 : 1.0;

    // Apply inertia when user releases drag
    const drag = dragStateRef.current;
    if (!drag.isDragging) {
      drag.rotY += drag.velY;
      drag.rotX += drag.velX;
      drag.velX *= 0.92;
      drag.velY *= 0.92;
      drag.rotX = THREE.MathUtils.clamp(drag.rotX, -1.1, 1.1);
    }

    if (rootRef.current) {
      const targetRotY = drag.rotY + mousePos.x * 0.36 + scrollProgress * Math.PI * 0.9 + t * 0.14 * speedMult;
      const targetRotX = drag.rotX - mousePos.y * 0.26 + scrollProgress * 0.32;
      const targetScale = (mode === "warp" ? 1.05 : 1.0) + Math.sin(scrollProgress * Math.PI) * 0.14;

      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 6);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 6);
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, dt * 5));
      rootRef.current.position.y = Math.sin(t * 1.25) * 0.09;
    }

    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y -= dt * 0.28 * speedMult;
      coreMeshRef.current.rotation.z += dt * 0.16 * speedMult;
    }

    if (innerPlasmaRef.current) {
      const pulse = 0.62 + Math.sin(t * 2.6 * speedMult) * 0.06;
      innerPlasmaRef.current.scale.setScalar(pulse);
      innerPlasmaRef.current.rotation.y += dt * 0.8 * speedMult;
    }

    if (wireShellRef.current) {
      wireShellRef.current.rotation.y += dt * 0.18 * speedMult;
      wireShellRef.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.42 * speedMult;
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.55) * 0.18;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= dt * 0.58 * speedMult;
      ring2Ref.current.rotation.z -= dt * 0.24 * speedMult;
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += dt * 0.34 * speedMult;
      ring3Ref.current.rotation.y += dt * 0.44 * speedMult;
    }

    if (haloRingRef.current) {
      haloRingRef.current.rotation.z -= dt * 0.22 * speedMult;
    }

    if (satellitesRef.current) {
      satellitesRef.current.rotation.y += dt * 0.65 * speedMult;
      satellitesRef.current.rotation.z = Math.sin(t * 0.6) * 0.25;
      satellitesRef.current.children.forEach((child, i) => {
        child.rotation.x += dt * 1.4;
        child.rotation.y += dt * 1.1;
        child.position.y = Math.sin(t * 1.8 + i * 1.5) * 0.22;
      });
    }

    if (shardsRef.current) {
      shardsRef.current.children.forEach((shard, idx) => {
        const meta = floatingShards[idx];
        shard.rotation.x += dt * meta.rotSpeed;
        shard.rotation.y += dt * meta.rotSpeed * 0.8;
        shard.position.y = meta.pos[1] + Math.sin(t * 1.3 + idx * 1.7) * 0.16;
      });
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.08 * speedMult + mousePos.x * 0.12;
      particlesRef.current.rotation.x = mousePos.y * 0.08 + Math.sin(t * 0.3) * 0.05;
    }
  });

  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[6, 7, 5]} intensity={2.6} color="#f8fafc" />
      <pointLight position={[-4.5, -2.5, 3.5]} intensity={3.2} color={palette.primary} />
      <pointLight position={[4, 2.5, -3.5]} intensity={2.6} color={palette.secondary} />

      <group ref={rootRef}>
        {/* Pulsing inner energy plasma nucleus */}
        <mesh ref={innerPlasmaRef}>
          <octahedronGeometry args={[0.72, 2]} />
          <meshStandardMaterial
            color={palette.primary}
            emissive={palette.primary}
            emissiveIntensity={2.1}
            roughness={0.2}
            metalness={0.3}
          />
        </mesh>

        {/* Faceted iridescent obsidian studio glass monolith */}
        <mesh ref={coreMeshRef}>
          <icosahedronGeometry args={[1.08, 1]} />
          <meshPhysicalMaterial
            color="#0b0e17"
            metalness={0.9}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={1}
            iridescence={1}
            iridescenceIOR={1.45}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Precision brushed titanium wireframe exo-cage */}
        <mesh ref={wireShellRef}>
          <icosahedronGeometry args={[1.22, 1]} />
          <meshStandardMaterial
            color="#e4e4e7"
            wireframe
            transparent
            opacity={0.28}
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>

        {/* Gimbal 1: Chrome Precision Outer Ring */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.76, 0.026, 20, 128]} />
          <meshStandardMaterial color="#f4f4f5" metalness={0.98} roughness={0.12} />
        </mesh>

        {/* Gimbal 2: Primary Emissive Orbital Arc */}
        <mesh ref={ring2Ref} rotation={[-Math.PI / 4, 0.5, 0.3]}>
          <torusGeometry args={[1.52, 0.016, 16, 110]} />
          <meshStandardMaterial
            color={palette.primary}
            emissive={palette.primary}
            emissiveIntensity={1.4}
            metalness={0.7}
            roughness={0.18}
          />
        </mesh>

        {/* Gimbal 3: Secondary Ultraviolet/Emerald Cross Ring */}
        <mesh ref={ring3Ref} rotation={[Math.PI / 2.2, -0.4, 0.6]}>
          <torusGeometry args={[1.98, 0.012, 16, 128]} />
          <meshStandardMaterial
            color={palette.secondary}
            emissive={palette.secondary}
            emissiveIntensity={1.1}
            transparent
            opacity={0.78}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Segmented subtle equatorial pulse band */}
        <mesh ref={haloRingRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.12, 2.15, 64]} />
          <meshBasicMaterial color={palette.halo} transparent opacity={0.26} side={THREE.DoubleSide} />
        </mesh>

        {/* 4 Orbiting Diamond Satellites */}
        <group ref={satellitesRef}>
          {[
            [2.05, 0, 0],
            [-2.05, 0, 0],
            [0, 0, 2.05],
            [0, 0, -2.05],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <octahedronGeometry args={[0.095, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? palette.primary : palette.secondary}
                emissive={idx % 2 === 0 ? palette.primary : palette.secondary}
                emissiveIntensity={1.5}
                metalness={0.6}
                roughness={0.15}
              />
            </mesh>
          ))}
        </group>

        {/* Floating Obsidian Crystal Shards */}
        <group ref={shardsRef}>
          {floatingShards.map((shard, idx) => (
            <mesh key={idx} position={shard.pos} scale={shard.scale}>
              <dodecahedronGeometry args={[1, 0]} />
              <meshPhysicalMaterial
                color="#18181b"
                metalness={0.95}
                roughness={0.1}
                clearcoat={1}
                iridescence={0.85}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Deep Spatial Galaxy Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={mode === "warp" ? 0.034 : 0.025}
          color={palette.halo}
          transparent
          opacity={0.68}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function StaticWebGLFallback({ scrollProgress }: { scrollProgress: number }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div
        className="h-64 w-64 rounded-full border border-white/15 bg-gradient-to-br from-white/10 via-[#2997ff]/15 to-[#a855f7]/10 shadow-[0_0_95px_rgba(41,151,255,0.28)] backdrop-blur-2xl transition-transform duration-300 sm:h-80 sm:w-80"
        style={{ transform: `rotate(${Math.round(scrollProgress * 60)}deg) scale(${1 + scrollProgress * 0.08})` }}
      >
        <div className="absolute inset-6 rounded-full border border-[#2997ff]/40" />
        <div className="absolute inset-14 rounded-2xl border border-white/25 bg-[#0b0d14]/85" />
      </div>
    </div>
  );
}

export default function HeroCanvas({ mode = "core" }: { mode?: Hero3DMode }) {
  const [mounted, setMounted] = useState(false);
  const [canWebGL, setCanWebGL] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const envDisposeRef = useRef<(() => void) | null>(null);

  const dragStateRef = useRef({
    isDragging: false,
    rotX: 0,
    rotY: 0,
    velX: 0,
    velY: 0,
    lastClientX: 0,
    lastClientY: 0,
  });

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    setIsMobile(window.innerWidth < 768);

    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      setCanWebGL(Boolean(gl));
    } catch {
      setCanWebGL(false);
    }

    const onScroll = () => {
      const h = Math.max(1, window.innerHeight * 1.4);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / h)));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      setMousePos({ x: nx, y: ny });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      if (envDisposeRef.current) envDisposeRef.current();
    };
  }, []);

  if (!mounted || reducedMotion || !canWebGL) {
    return <StaticWebGLFallback scrollProgress={scrollProgress} />;
  }

  return (
    <div
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      onPointerDown={(e) => {
        dragStateRef.current.isDragging = true;
        dragStateRef.current.lastClientX = e.clientX;
        dragStateRef.current.lastClientY = e.clientY;
        dragStateRef.current.velX = 0;
        dragStateRef.current.velY = 0;
      }}
      onPointerMove={(e) => {
        if (!dragStateRef.current.isDragging) return;
        const dx = e.clientX - dragStateRef.current.lastClientX;
        const dy = e.clientY - dragStateRef.current.lastClientY;
        dragStateRef.current.lastClientX = e.clientX;
        dragStateRef.current.lastClientY = e.clientY;
        const vY = dx * 0.011;
        const vX = dy * 0.011;
        dragStateRef.current.rotY += vY;
        dragStateRef.current.rotX = THREE.MathUtils.clamp(dragStateRef.current.rotX + vX, -1.1, 1.1);
        dragStateRef.current.velY = vY * 0.85;
        dragStateRef.current.velX = vX * 0.85;
      }}
      onPointerUp={() => {
        dragStateRef.current.isDragging = false;
      }}
      onPointerCancel={() => {
        dragStateRef.current.isDragging = false;
      }}
      onPointerLeave={() => {
        dragStateRef.current.isDragging = false;
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.35] : [1, 1.75]}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.25;
          try {
            const pmrem = new THREE.PMREMGenerator(gl);
            const room = new RoomEnvironment();
            const envRT = pmrem.fromScene(room, 0.04);
            scene.environment = envRT.texture;
            scene.environmentIntensity = 0.85;
            envDisposeRef.current = () => {
              envRT.dispose();
              room.dispose();
              pmrem.dispose();
            };
          } catch {
            // Non-fatal fallback without studio env cubemap
          }
        }}
      >
        <QuantumMonolith
          mode={mode}
          scrollProgress={scrollProgress}
          mousePos={mousePos}
          dragStateRef={dragStateRef}
          particleCount={isMobile ? 120 : 260}
        />
      </Canvas>
    </div>
  );
}
