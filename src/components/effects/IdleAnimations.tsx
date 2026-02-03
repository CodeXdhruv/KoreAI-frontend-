/**
 * Idle Animations
 * 
 * Ambient life in the city: clouds, birds, subtle movement.
 * Always running to make the city feel alive.
 */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
  cloud: '#FFFFFF',
  cloudShadow: '#E8E8E8',
  bird: '#333333',
};

function PixelCloud({ initialPosition }: { initialPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const speed = 0.1 + Math.random() * 0.05;
  
  useFrame((state) => {
    if (groupRef.current) {
      // Move across the sky
      groupRef.current.position.x = 
        ((initialPosition[0] + state.clock.elapsedTime * speed) % 12) - 6;
      
      // Subtle vertical bob (stepped for 8-bit feel)
      const time = Math.floor(state.clock.elapsedTime * 4) / 4;
      groupRef.current.position.y = initialPosition[1] + Math.sin(time) * 0.1;
    }
  });
  
  return (
    <group ref={groupRef} position={initialPosition}>
      {/* Cloud puffs - blocky */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.4, 0.2, 0.2]} />
        <meshStandardMaterial color={COLORS.cloud} flatShading />
      </mesh>
      <mesh position={[0.2, 0.1, 0]}>
        <boxGeometry args={[0.3, 0.25, 0.2]} />
        <meshStandardMaterial color={COLORS.cloud} flatShading />
      </mesh>
      <mesh position={[-0.15, 0.05, 0]}>
        <boxGeometry args={[0.25, 0.2, 0.15]} />
        <meshStandardMaterial color={COLORS.cloudShadow} flatShading />
      </mesh>
    </group>
  );
}

function PixelBird({ delay }: { delay: number }) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime + delay;
      
      // Circular flight path
      const radius = 3 + Math.sin(t * 0.2) * 0.5;
      groupRef.current.position.x = Math.cos(t * 0.3) * radius;
      groupRef.current.position.z = Math.sin(t * 0.3) * radius;
      groupRef.current.position.y = 3 + Math.sin(t * 2) * 0.2;
      
      // Face direction of movement
      groupRef.current.rotation.y = -t * 0.3 + Math.PI / 2;
      
      // Wing flap (stepped)
      const wingAngle = Math.floor(state.clock.elapsedTime * 8) % 2 === 0 ? 0.3 : -0.3;
      groupRef.current.children.forEach((child, i) => {
        if (i > 0) {
          child.rotation.z = i === 1 ? wingAngle : -wingAngle;
        }
      });
    }
  });
  
  return (
    <group ref={groupRef}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[0.12, 0.06, 0.06]} />
        <meshStandardMaterial color={COLORS.bird} flatShading />
      </mesh>
      {/* Wings */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.08, 0.02, 0.1]} />
        <meshStandardMaterial color={COLORS.bird} flatShading />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[0.08, 0.02, 0.1]} />
        <meshStandardMaterial color={COLORS.bird} flatShading />
      </mesh>
    </group>
  );
}

export function IdleAnimations() {
  const clouds = useMemo(() => [
    [-4, 4, -2],
    [0, 4.5, 3],
    [3, 3.8, -1],
    [-2, 4.2, 2],
  ] as [number, number, number][], []);
  
  return (
    <group>
      {/* Clouds */}
      {clouds.map((pos, i) => (
        <PixelCloud key={`cloud-${i}`} initialPosition={pos} />
      ))}
      
      {/* Birds */}
      <PixelBird delay={0} />
      <PixelBird delay={Math.PI} />
    </group>
  );
}
