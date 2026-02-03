/**
 * Dynamic Lighting Component
 * 
 * Time-based lighting that changes throughout the day.
 * Includes ambient light, directional light, and fog.
 */
'use client';

import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeOfDay, useTimeColors } from '@/hooks/useTimeOfDay';

export function DynamicLighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const directionalRef = useRef<THREE.DirectionalLight>(null);
  const { sunPosition, timeOfDay } = useTimeOfDay();
  const colors = useTimeColors();
  const { scene } = useThree();
  
  // Target colors for smooth interpolation
  const targetAmbient = useRef(new THREE.Color(colors.ambient));
  const targetDirectional = useRef(new THREE.Color(colors.directional));
  const targetFog = useRef(new THREE.Color(colors.fogColor));
  
  // Update targets when time changes
  useEffect(() => {
    targetAmbient.current.set(colors.ambient);
    targetDirectional.current.set(colors.directional);
    targetFog.current.set(colors.fogColor);
  }, [colors]);
  
  // Smoothly animate lighting changes
  useFrame(() => {
    if (ambientRef.current) {
      ambientRef.current.color.lerp(targetAmbient.current, 0.02);
      // Smoothly transition intensity
      const currentIntensity = ambientRef.current.intensity;
      const targetIntensity = colors.ambientIntensity;
      ambientRef.current.intensity += (targetIntensity - currentIntensity) * 0.02;
    }
    
    if (directionalRef.current) {
      directionalRef.current.color.lerp(targetDirectional.current, 0.02);
      // Smoothly transition intensity
      const currentIntensity = directionalRef.current.intensity;
      const targetIntensity = colors.directionalIntensity;
      directionalRef.current.intensity += (targetIntensity - currentIntensity) * 0.02;
    }
    
    // Update fog
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      (scene.fog.color as THREE.Color).lerp(targetFog.current, 0.02);
      const currentDensity = scene.fog.density;
      scene.fog.density += (colors.fogDensity - currentDensity) * 0.02;
    }
  });
  
  // Calculate directional light position based on sun position
  const lightPosition: [number, number, number] = [
    Math.cos(sunPosition * Math.PI) * 10,
    sunPosition * 8 + 2,
    -5
  ];
  
  return (
    <>
      {/* Ambient light - fills shadows */}
      <ambientLight
        ref={ambientRef}
        color={colors.ambient}
        intensity={colors.ambientIntensity}
      />
      
      {/* Main directional light - sun/moon */}
      <directionalLight
        ref={directionalRef}
        position={lightPosition}
        color={colors.directional}
        intensity={colors.directionalIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Hemisphere light for natural sky-ground color blending */}
      <hemisphereLight
        args={[colors.ambient, '#3d5a4a', 0.3]}
      />
    </>
  );
}

/**
 * Fog component that updates with time of day
 */
export function DynamicFog() {
  const colors = useTimeColors();
  const { scene } = useThree();
  
  useEffect(() => {
    // Create exponential fog
    scene.fog = new THREE.FogExp2(colors.fogColor, colors.fogDensity);
    
    return () => {
      scene.fog = null;
    };
  }, []);
  
  return null;
}
