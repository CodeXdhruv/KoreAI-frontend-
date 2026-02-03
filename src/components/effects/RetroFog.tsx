/**
 * Retro Fog Effect
 * 
 * Dithered fog overlay for SOFT_PENALTY action.
 * Creates a calm, misty atmosphere without being punishing.
 */
'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/stores/cityStore';

export function RetroFog() {
  const { scene } = useThree();
  const { visuals } = useCityStore();
  const fogRef = useRef<THREE.FogExp2 | null>(null);
  
  useFrame(() => {
    if (visuals.fogDensity > 0) {
      if (!fogRef.current) {
        // Create exponential fog with soft blue-gray color
        fogRef.current = new THREE.FogExp2('#9BA8AB', 0);
        scene.fog = fogRef.current;
      }
      
      // Smoothly adjust fog density
      const targetDensity = visuals.fogDensity * 0.15;
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        targetDensity,
        0.05
      );
    } else {
      if (fogRef.current) {
        // Fade out fog
        fogRef.current.density = THREE.MathUtils.lerp(
          fogRef.current.density,
          0,
          0.05
        );
        
        if (fogRef.current.density < 0.001) {
          scene.fog = null;
          fogRef.current = null;
        }
      }
    }
  });
  
  return null;
}
