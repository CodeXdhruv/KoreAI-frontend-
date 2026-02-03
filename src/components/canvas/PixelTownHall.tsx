/**
 * Pixel Town Hall Component
 * 
 * Central building representing overall streak.
 * 8-bit blocky design with CoC-style importance.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/stores/cityStore';

// 8-bit palette for Town Hall
const COLORS = {
  wall: '#E8D4A8',       // Cream/stone
  wallDark: '#C9B896',   // Darker stone
  roof: '#8B4513',       // Brown roof
  roofHighlight: '#A0522D',
  door: '#4A3728',       // Dark door
  window: '#87CEEB',     // Light blue window
  gold: '#FFD700',       // Gold accents
  flag: '#FF4444',       // Red flag
};

export function PixelTownHall() {
  const groupRef = useRef<THREE.Group>(null);
  const { visuals } = useCityStore();
  
  // Subtle bob animation
  useFrame((state) => {
    if (groupRef.current) {
      const baseScale = visuals.buildingScale;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.02;
      groupRef.current.scale.setScalar(baseScale * pulse);
    }
  });
  
  return (
    <group ref={groupRef} position={[0, 0.6, 0]}>
      {/* Main building body */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color={COLORS.wall} flatShading />
      </mesh>
      
      {/* Second floor */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[1.2, 0.5, 1.2]} />
        <meshStandardMaterial color={COLORS.wallDark} flatShading />
      </mesh>
      
      {/* Roof - pyramid shape */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <coneGeometry args={[0.9, 0.6, 4]} />
        <meshStandardMaterial color={COLORS.roof} flatShading />
      </mesh>
      
      {/* Roof tip gold ornament */}
      <mesh position={[0, 2.15, 0]}>
        <sphereGeometry args={[0.1, 6, 6]} />
        <meshStandardMaterial color={COLORS.gold} flatShading />
      </mesh>
      
      {/* Door */}
      <mesh position={[0, 0.3, 0.76]}>
        <boxGeometry args={[0.3, 0.5, 0.05]} />
        <meshStandardMaterial color={COLORS.door} flatShading />
      </mesh>
      
      {/* Windows - front */}
      <mesh position={[-0.4, 0.7, 0.76]}>
        <boxGeometry args={[0.2, 0.2, 0.02]} />
        <meshStandardMaterial color={COLORS.window} flatShading emissive={COLORS.window} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.4, 0.7, 0.76]}>
        <boxGeometry args={[0.2, 0.2, 0.02]} />
        <meshStandardMaterial color={COLORS.window} flatShading emissive={COLORS.window} emissiveIntensity={0.3} />
      </mesh>
      
      {/* Flag pole */}
      <mesh position={[0.5, 1.5, 0.5]}>
        <cylinderGeometry args={[0.02, 0.02, 0.8, 6]} />
        <meshStandardMaterial color={COLORS.door} flatShading />
      </mesh>
      
      {/* Flag */}
      <mesh position={[0.65, 1.75, 0.5]}>
        <boxGeometry args={[0.25, 0.15, 0.02]} />
        <meshStandardMaterial color={COLORS.flag} flatShading />
      </mesh>
    </group>
  );
}
