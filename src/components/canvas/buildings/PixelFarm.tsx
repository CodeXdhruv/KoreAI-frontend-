/**
 * Pixel Farm Component (Diet habit)
 * 
 * Farm for healthy eating/diet habits.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
  dirt: '#8B4513',
  dirtLight: '#A0522D',
  crop: '#228B22',
  cropLight: '#32CD32',
  wood: '#DEB887',
  roof: '#CD853F',
  wheat: '#F4A460',
};

export function PixelFarm() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.55 + 4) * 0.02;
    }
  });
  
  return (
    <group ref={groupRef} position={[2, 0.6, 2]}>
      {/* Barn */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.4]} />
        <meshStandardMaterial color={COLORS.wood} flatShading />
      </mesh>
      
      {/* Barn roof */}
      <mesh position={[0, 0.65, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.25, 0.55, 4]} />
        <meshStandardMaterial color={COLORS.roof} flatShading />
      </mesh>
      
      {/* Barn door */}
      <mesh position={[0, 0.2, 0.21]}>
        <boxGeometry args={[0.2, 0.3, 0.02]} />
        <meshStandardMaterial color={COLORS.dirt} flatShading />
      </mesh>
      
      {/* Farm plots */}
      <mesh position={[-0.5, 0.05, 0]} castShadow>
        <boxGeometry args={[0.4, 0.1, 0.8]} />
        <meshStandardMaterial color={COLORS.dirt} flatShading />
      </mesh>
      
      {/* Crops - wheat/vegetables */}
      {[-0.5, -0.5, -0.5].map((x, xi) =>
        [-0.3, 0, 0.3].map((z, zi) => (
          <mesh key={`crop-${xi}-${zi}`} position={[x, 0.2, z]} castShadow>
            <boxGeometry args={[0.08, 0.15 + Math.random() * 0.1, 0.08]} />
            <meshStandardMaterial 
              color={zi % 2 === 0 ? COLORS.crop : COLORS.cropLight} 
              flatShading 
            />
          </mesh>
        ))
      )}
      
      {/* Wheat stalks */}
      {[0.5, 0.5].map((x, i) => (
        <mesh key={`wheat-${i}`} position={[x, 0.15, -0.2 + i * 0.4]} castShadow>
          <cylinderGeometry args={[0.02, 0.03, 0.25, 6]} />
          <meshStandardMaterial color={COLORS.wheat} flatShading />
        </mesh>
      ))}
    </group>
  );
}
