/**
 * Building Effects
 * 
 * Visual effects for building progression and decay.
 * Includes fire, smoke, level-up glow, and XP gain effects.
 */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualState } from '@/stores/buildingStore';

interface FireEffectProps {
  position: [number, number, number];
  intensity: 'small' | 'medium' | 'large';
}

/**
 * Fire particle effect for decayed buildings
 */
export function FireEffect({ position, intensity }: FireEffectProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);
  
  // Particle count based on intensity
  const particleCount = useMemo(() => {
    switch (intensity) {
      case 'small': return 20;
      case 'medium': return 40;
      case 'large': return 80;
    }
  }, [intensity]);
  
  // Generate particle positions
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Start at base of fire
      pos[i3] = (Math.random() - 0.5) * 0.3;
      pos[i3 + 1] = Math.random() * 0.2;
      pos[i3 + 2] = (Math.random() - 0.5) * 0.3;
      
      // Upward velocity with some randomness
      vel[i3] = (Math.random() - 0.5) * 0.02;
      vel[i3 + 1] = 0.02 + Math.random() * 0.03;
      vel[i3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    
    return { positions: pos, velocities: vel };
  }, [particleCount]);
  
  // Animate particles
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    const positionArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Update positions
      positionArray[i3] += velocities[i3];
      positionArray[i3 + 1] += velocities[i3 + 1];
      positionArray[i3 + 2] += velocities[i3 + 2];
      
      // Reset when particle goes too high
      if (positionArray[i3 + 1] > 1.5) {
        positionArray[i3] = (Math.random() - 0.5) * 0.3;
        positionArray[i3 + 1] = 0;
        positionArray[i3 + 2] = (Math.random() - 0.5) * 0.3;
      }
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Flicker effect
    if (materialRef.current) {
      materialRef.current.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 10) * 0.2;
    }
  });
  
  // Size based on intensity
  const size = intensity === 'small' ? 0.08 : intensity === 'medium' ? 0.12 : 0.16;
  
  return (
    <group position={position}>
      {/* Fire particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={materialRef}
          color="#FF6B35"
          size={size}
          sizeAttenuation
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Fire glow light */}
      <pointLight
        color="#FF4500"
        intensity={intensity === 'small' ? 0.5 : intensity === 'medium' ? 1 : 2}
        distance={3}
        decay={2}
      />
    </group>
  );
}

interface SmokeEffectProps {
  position: [number, number, number];
}

/**
 * Smoke particle effect for slight decay
 */
export function SmokeEffect({ position }: SmokeEffectProps) {
  const particlesRef = useRef<THREE.Points>(null);
  
  const particleCount = 15;
  
  // Generate particle positions
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 0.2;
      pos[i3 + 1] = Math.random() * 0.5;
      pos[i3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    
    return pos;
  }, []);
  
  // Gentle floating animation
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    const positionArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Slow rise
      positionArray[i3 + 1] += 0.005;
      
      // Slight horizontal drift
      positionArray[i3] += Math.sin(state.clock.elapsedTime + i) * 0.001;
      
      // Reset when too high
      if (positionArray[i3 + 1] > 1) {
        positionArray[i3 + 1] = 0;
      }
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={particlesRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#888888"
        size={0.1}
        sizeAttenuation
        transparent
        opacity={0.4}
        depthWrite={false}
      />
    </points>
  );
}

interface LevelUpGlowProps {
  position: [number, number, number];
  isActive: boolean;
}

/**
 * Level up glow effect
 */
export function LevelUpGlow({ position, isActive }: LevelUpGlowProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);
  
  useFrame((state, delta) => {
    if (!ringRef.current || !isActive) return;
    
    pulseRef.current += delta * 3;
    
    // Expand and fade
    const scale = 1 + pulseRef.current * 0.5;
    ringRef.current.scale.set(scale, scale, 1);
    
    const material = ringRef.current.material as THREE.MeshBasicMaterial;
    material.opacity = Math.max(0, 1 - pulseRef.current * 0.3);
    
    // Reset after animation
    if (pulseRef.current > 3) {
      pulseRef.current = 0;
    }
  });
  
  if (!isActive) return null;
  
  return (
    <mesh ref={ringRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.8, 1, 32]} />
      <meshBasicMaterial
        color="#FFD700"
        transparent
        opacity={1}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

interface DecayEffectWrapperProps {
  visualState: VisualState;
  buildingPosition: [number, number, number];
  buildingHeight: number;
}

/**
 * Wrapper component that renders appropriate effect based on visual state
 */
export function DecayEffectWrapper({ visualState, buildingPosition, buildingHeight }: DecayEffectWrapperProps) {
  const effectPosition: [number, number, number] = [
    buildingPosition[0],
    buildingPosition[1] + buildingHeight + 0.3,
    buildingPosition[2],
  ];
  
  switch (visualState) {
    case 'smoke':
      return <SmokeEffect position={effectPosition} />;
    case 'small_fire':
      return <FireEffect position={effectPosition} intensity="small" />;
    case 'medium_fire':
      return <FireEffect position={effectPosition} intensity="medium" />;
    case 'large_fire':
      return <FireEffect position={effectPosition} intensity="large" />;
    case 'normal':
    default:
      return null;
  }
}
