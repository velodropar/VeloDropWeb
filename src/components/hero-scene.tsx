'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, OrbitControls, Sparkles } from '@react-three/drei';
import { useRef } from 'react';
import type { Mesh } from 'three';

function Core() {
  const mesh = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.16;
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.12;
    }
  });
  return (
    <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.7}>
      <mesh ref={mesh} scale={1.65}>
        <icosahedronGeometry args={[1, 5]} />
        <MeshDistortMaterial color="#b8ff5c" roughness={0.2} metalness={0.62} distort={0.34} speed={1.7} />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <div className="hero-scene" aria-label="Objeto tridimensional abstracto de VeloDrop" role="img">
      <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.1} />
        <pointLight position={[3, 3, 4]} intensity={32} color="#d8ffad" />
        <pointLight position={[-4, -2, 1]} intensity={18} color="#7895ff" />
        <Core />
        <Sparkles count={65} scale={5.5} size={2.2} speed={0.25} color="#d9ffb6" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.35} />
      </Canvas>
      <div className="hero-scene-label"><span>V</span><div><b>VELOCIDAD PARA DESCUBRIR</b><small>Una nueva forma de comprar</small></div></div>
    </div>
  );
}
