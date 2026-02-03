/**
 * Pixel Glow Effect
 * 
 * Retro-style glow for COMPENSATE_REWARD action.
 * Stepped particle animation with saturation boost.
 */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/stores/cityStore';

export function PixelGlow() {
  const { visuals } = useCityStore();
  const particlesRef = useRef<THREE.Points>(null);
  
  // Create particle geometry
  const { positions, colors } = useMemo(() => {
    const count = 50;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      // Distribute particles around the island
      const angle = Math.random() * Math.PI * 2;
      const radius = 2 + Math.random() * 2;
      
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = Math.random() * 3;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      
      // Golden/warm colors
      col[i * 3] = 1;
      col[i * 3 + 1] = 0.8 + Math.random() * 0.2;
      col[i * 3 + 2] = 0.2 + Math.random() * 0.3;
    }
    
    return { positions: pos, colors: col };
  }, []);
  
  // Stepped animation (8fps feel)
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    // Only show when glowing
    particlesRef.current.visible = visuals.glowIntensity > 0;
    
    if (visuals.glowIntensity > 0) {
      const time = Math.floor(state.clock.elapsedTime * 8) / 8; // 8fps
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < positions.length / 3; i++) {
        // Float upward in stepped motion
        positions[i * 3 + 1] += 0.02;
        
        // Reset when too high
        if (positions[i * 3 + 1] > 4) {
          positions[i * 3 + 1] = 0;
        }
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      particlesRef.current.rotation.y = time * 0.2;
    }
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}
