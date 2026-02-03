/**
 * Street Lights Component
 * 
 * Glowing street lamps that illuminate the city at night.
 * Placed around the island perimeter and near buildings.
 */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeOfDay } from '@/hooks/useTimeOfDay';

interface StreetLampProps {
  position: [number, number, number];
  color?: string;
  intensity?: number;
}

/**
 * Single street lamp with glowing top
 */
function StreetLamp({ position, color = '#FFAA44', intensity = 1 }: StreetLampProps) {
  const glowRef = useRef<THREE.Mesh>(null);
  const { isNight, timeOfDay } = useTimeOfDay();
  
  // Only glow during night/evening/dusk
  const shouldGlow = timeOfDay === 'night' || timeOfDay === 'evening' || timeOfDay === 'dusk';
  
  // Gentle flicker animation
  useFrame((state) => {
    if (glowRef.current && shouldGlow) {
      const material = glowRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.8 + Math.sin(state.clock.elapsedTime * 3 + position[0]) * 0.2;
    }
  });
  
  return (
    <group position={position}>
      {/* Lamp post */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.6, 6]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      
      {/* Lamp head */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.12]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      
      {/* Glowing bulb */}
      <mesh ref={glowRef} position={[0, 0.58, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={shouldGlow ? 1 : 0}
        />
      </mesh>
      
      {/* Point light for illumination */}
      {shouldGlow && (
        <pointLight
          position={[0, 0.55, 0]}
          color={color}
          intensity={intensity}
          distance={3}
          decay={2}
        />
      )}
    </group>
  );
}

/**
 * All street lights placed around the city
 */
export function StreetLights() {
  // Lamp positions around the island
  const lampPositions: [number, number, number][] = useMemo(() => [
    // Front corners
    [-2.5, 0.5, 2.5],
    [2.5, 0.5, 2.5],
    // Back corners
    [-2.5, 0.5, -2.5],
    [2.5, 0.5, -2.5],
    // Side lamps
    [0, 0.5, 3],
    [3, 0.5, 0],
    [-3, 0.5, 0],
    [0, 0.5, -3],
    // Near town hall
    [0.8, 0.5, 0.8],
    [-0.8, 0.5, 0.8],
  ], []);
  
  return (
    <group>
      {lampPositions.map((pos, i) => (
        <StreetLamp 
          key={i} 
          position={pos} 
          intensity={0.8}
          color={i % 2 === 0 ? '#FFAA44' : '#FFD700'}
        />
      ))}
    </group>
  );
}

/**
 * Glowing windows for buildings at night
 */
export function NightGlowWindows() {
  const { timeOfDay } = useTimeOfDay();
  
  // Only show during night/evening
  const shouldGlow = timeOfDay === 'night' || timeOfDay === 'evening' || timeOfDay === 'dusk';
  
  if (!shouldGlow) return null;
  
  // Window positions on various buildings
  const windows: { pos: [number, number, number]; color: string }[] = [
    // Library windows
    { pos: [-2, 1.2, 0], color: '#FFE4B5' },
    { pos: [-2, 1.5, 0.2], color: '#FFD700' },
    // House windows  
    { pos: [2, 0.9, 0], color: '#FFA500' },
    { pos: [2, 1.2, -0.2], color: '#FFE4B5' },
    // Shrine glow
    { pos: [-1.5, 1, -2], color: '#9370DB' },
    // Arena torches
    { pos: [0, 1.5, 2], color: '#FF6347' },
    { pos: [0.3, 1.5, 2], color: '#FF4500' },
  ];
  
  return (
    <group>
      {windows.map((w, i) => (
        <pointLight
          key={i}
          position={w.pos}
          color={w.color}
          intensity={0.5}
          distance={2}
          decay={2}
        />
      ))}
    </group>
  );
}
