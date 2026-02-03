/**
 * Pixel Library Component (Study habit)
 * 
 * Library building for study/learning habits.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
  brick: '#A0522D',
  brickDark: '#8B4513',
  roof: '#4A4A4A',
  window: '#87CEEB',
  door: '#3D2817',
  gold: '#C9A227',
};

export function PixelLibrary() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.6 + 1) * 0.02;
    }
  });
  
  return (
    <group ref={groupRef} position={[-2.5, 0.6, 0]}>
      {/* Main building */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.9, 0.8, 0.7]} />
        <meshStandardMaterial color={COLORS.brick} flatShading />
      </mesh>
      
      {/* Roof */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[1, 0.15, 0.8]} />
        <meshStandardMaterial color={COLORS.roof} flatShading />
      </mesh>
      
      {/* Windows with glowing books inside */}
      <mesh position={[0.2, 0.5, 0.36]}>
        <boxGeometry args={[0.2, 0.3, 0.02]} />
        <meshStandardMaterial 
          color={COLORS.window} 
          emissive="#FFE4B5" 
          emissiveIntensity={0.4} 
          flatShading 
        />
      </mesh>
      <mesh position={[-0.2, 0.5, 0.36]}>
        <boxGeometry args={[0.2, 0.3, 0.02]} />
        <meshStandardMaterial 
          color={COLORS.window} 
          emissive="#FFE4B5" 
          emissiveIntensity={0.4} 
          flatShading 
        />
      </mesh>
      
      {/* Door */}
      <mesh position={[0, 0.2, 0.36]}>
        <boxGeometry args={[0.2, 0.35, 0.02]} />
        <meshStandardMaterial color={COLORS.door} flatShading />
      </mesh>
      
      {/* Decorative columns */}
      <mesh position={[-0.35, 0.4, 0.36]} castShadow>
        <boxGeometry args={[0.08, 0.7, 0.08]} />
        <meshStandardMaterial color={COLORS.brickDark} flatShading />
      </mesh>
      <mesh position={[0.35, 0.4, 0.36]} castShadow>
        <boxGeometry args={[0.08, 0.7, 0.08]} />
        <meshStandardMaterial color={COLORS.brickDark} flatShading />
      </mesh>
      
      {/* Book on top (wisdom symbol) */}
      <mesh position={[0, 1.05, 0]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.25, 0.05, 0.18]} />
        <meshStandardMaterial color={COLORS.gold} flatShading />
      </mesh>
    </group>
  );
}
