'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function useCoinFaceTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#C4FF3D';
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#8FCC1A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 128, 108, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#14132b';
      ctx.font = 'bold 140px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₹', 128, 140);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);
}

function Coins({ count = 18 }: { count?: number }) {
  const faceTexture = useCoinFaceTexture();

  const coinsData = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        basePosition: [
          (Math.random() - 0.5) * 26,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 12 - 3,
        ] as [number, number, number],
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        phaseZ: Math.random() * Math.PI * 2,
        speedX: 0.15 + Math.random() * 0.25,
        speedY: 0.2 + Math.random() * 0.3,
        speedZ: 0.1 + Math.random() * 0.2,
        ampX: 2 + Math.random() * 3,
        ampY: 1.5 + Math.random() * 2.5,
        ampZ: 1 + Math.random() * 2,
        spin: 0.003 + Math.random() * 0.006,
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
      mesh.position.x = c.basePosition[0] + Math.sin(t * c.speedX + c.phaseX) * c.ampX;
      mesh.position.y = c.basePosition[1] + Math.sin(t * c.speedY + c.phaseY) * c.ampY;
      mesh.position.z = c.basePosition[2] + Math.cos(t * c.speedZ + c.phaseZ) * c.ampZ;
    });
  });

  return (
    <>
      {coinsData.map((c, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }} position={c.basePosition}>
          <cylinderGeometry args={[0.55, 0.55, 0.12, 32]} />
          <meshStandardMaterial
            attach="material-0"
            color="#C4FF3D"
            emissive="#C4FF3D"
            emissiveIntensity={0.25}
            metalness={0.1}
            roughness={0.4}
          />
          <meshStandardMaterial
            attach="material-1"
            map={faceTexture}
            emissive="#C4FF3D"
            emissiveIntensity={0.15}
            metalness={0.1}
            roughness={0.4}
          />
          <meshStandardMaterial
            attach="material-2"
            map={faceTexture}
            emissive="#C4FF3D"
            emissiveIntensity={0.15}
            metalness={0.1}
            roughness={0.4}
          />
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
          args={[positions, 3]}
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
function CameraRig({ scrollRef }: { scrollRef: MutableRefObject<number> }) {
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
    <div className="fixed inset-0 z-0 pointer-events-none">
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