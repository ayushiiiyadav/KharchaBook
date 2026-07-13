'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ---------- Floating coins ----------
function Coins({ count = 14 }: { count?: number }) {
  const coinsData = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        position: [
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 10 - 4,
        ] as [number, number, number],
        phase: Math.random() * Math.PI * 2,
        spin: 0.003 + Math.random() * 0.006,
        bobSpeed: 0.4 + Math.random() * 0.6,
        bobAmt: 0.4 + Math.random() * 0.6,
      })),
    [count]
  );

  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    coinsData.forEach((c, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      mesh.rotation.y += c.spin;
      mesh.rotation.x += c.spin * 0.4;
      mesh.position.y = c.position[1] + Math.sin(t * c.bobSpeed + c.phase) * c.bobAmt;
    });
  });

  return (
    <>
      {coinsData.map((c, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }} position={c.position}>
          <cylinderGeometry args={[0.55, 0.55, 0.12, 28]} />
          <meshStandardMaterial color="#FFC93D" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
    </>
  );
}

// ---------- Sparkle particle field ----------
function Particles({ count = 260 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 30 - 6;
    }
    return arr;
  }, [count]);

  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#C9B8FF" size={0.06} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

// ---------- Mood-linked point light ----------
function MoodLight({ color }: { color: string }) {
  const ref = useRef<THREE.PointLight>(null);
  const target = useMemo(() => new THREE.Color(color), [color]);

  useFrame(() => {
    if (ref.current) ref.current.color.lerp(target, 0.04);
  });

  return <pointLight ref={ref} position={[4, 6, 10]} intensity={2.2} />;
}

// ---------- Camera parallax + scroll dolly ----------
function CameraRig({ scrollRef }: { scrollRef: React.MutableRefObject<number> }) {
  useFrame((state) => {
    const { camera, pointer } = state;
    camera.position.x += (pointer.x * 2.2 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * 1.6 - camera.position.y) * 0.03;
    camera.position.z = 14 - scrollRef.current * 4;
    camera.lookAt(0, 0, -2);
  });
  return null;
}

// ---------- Main exported scene ----------
export default function SceneCanvas({ moodColor = '#5B3CC4' }: { moodColor?: string }) {
  const scrollRef = useRef(0);

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollRef.current = max > 0 ? window.scrollY / max : 0;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 14], fov: 55 }}>
        <ambientLight color="#554488" intensity={1.1} />
        <MoodLight color={moodColor} />
        <pointLight color="#FF3D8A" position={[-8, -4, 6]} intensity={1.0} />
        <Coins />
        <Particles />
        <CameraRig scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}
