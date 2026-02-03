/**
 * Dynamic Sky Component
 * 
 * Three.js sky that changes based on time of day.
 * Creates a gradient dome that reflects the current time.
 */
'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeOfDay, useTimeColors, TimeOfDay } from '@/hooks/useTimeOfDay';

// Create a gradient sky shader
const SkyShaderMaterial = {
  uniforms: {
    topColor: { value: new THREE.Color('#87CEEB') },
    middleColor: { value: new THREE.Color('#ADD8E6') },
    bottomColor: { value: new THREE.Color('#E0F4FF') },
    offset: { value: 0 },
    exponent: { value: 0.6 },
  },
  vertexShader: `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 middleColor;
    uniform vec3 bottomColor;
    uniform float offset;
    uniform float exponent;
    varying vec3 vWorldPosition;
    
    void main() {
      float h = normalize(vWorldPosition + offset).y;
      
      // Three-part gradient
      vec3 color;
      if (h > 0.5) {
        color = mix(middleColor, topColor, (h - 0.5) * 2.0);
      } else {
        color = mix(bottomColor, middleColor, h * 2.0);
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

export function DynamicSky() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { timeOfDay, transitionProgress } = useTimeOfDay();
  const colors = useTimeColors();
  
  // Parse sky colors
  const skyColors = useMemo(() => {
    const [top, middle, bottom] = colors.sky.length === 3 
      ? colors.sky 
      : [colors.sky[0], colors.sky[1] || colors.sky[0], colors.sky[2] || colors.sky[0]];
    return {
      top: new THREE.Color(top),
      middle: new THREE.Color(middle),
      bottom: new THREE.Color(bottom),
    };
  }, [colors.sky]);
  
  // Smoothly animate color transitions
  useFrame(() => {
    if (materialRef.current) {
      const uniforms = materialRef.current.uniforms;
      uniforms.topColor.value.lerp(skyColors.top, 0.02);
      uniforms.middleColor.value.lerp(skyColors.middle, 0.02);
      uniforms.bottomColor.value.lerp(skyColors.bottom, 0.02);
    }
  });
  
  return (
    <mesh ref={meshRef} scale={[100, 100, 100]}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        args={[SkyShaderMaterial]}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Stars component for night sky
 */
export function Stars() {
  const { isNight, timeOfDay } = useTimeOfDay();
  const starsRef = useRef<THREE.Points>(null);
  
  // Generate star positions
  const starGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    
    for (let i = 0; i < 500; i++) {
      // Random positions on a sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 80 + Math.random() * 10;
      
      vertices.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 20, // Offset upward
        r * Math.sin(phi) * Math.sin(theta)
      );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    return geometry;
  }, []);
  
  // Twinkle animation
  useFrame((state) => {
    if (starsRef.current && starsRef.current.material) {
      const material = starsRef.current.material as THREE.PointsMaterial;
      // Gentle opacity pulsing
      const opacity = isNight ? 0.6 + Math.sin(state.clock.elapsedTime * 0.5) * 0.2 : 0;
      material.opacity = opacity;
    }
  });
  
  // Only show during night/evening
  if (timeOfDay !== 'night' && timeOfDay !== 'evening' && timeOfDay !== 'dusk') {
    return null;
  }
  
  return (
    <points ref={starsRef} geometry={starGeometry}>
      <pointsMaterial
        color="#FFFFFF"
        size={0.3}
        sizeAttenuation
        transparent
        opacity={0.6}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Moon component for night sky
 */
export function Moon() {
  const { isNight, timeOfDay, hour } = useTimeOfDay();
  const moonRef = useRef<THREE.Mesh>(null);
  
  // Calculate moon position based on hour
  const moonPosition = useMemo(() => {
    // Moon rises around 8pm, peaks at midnight, sets at 4am
    let angle = 0;
    if (hour >= 20) {
      angle = ((hour - 20) / 8) * Math.PI;
    } else if (hour < 4) {
      angle = ((hour + 4) / 8) * Math.PI;
    }
    
    const x = Math.cos(angle) * 40;
    const y = Math.sin(angle) * 30 + 20;
    const z = -30;
    
    return [x, y, z] as [number, number, number];
  }, [hour]);
  
  // Gentle floating animation
  useFrame((state) => {
    if (moonRef.current) {
      moonRef.current.position.y = moonPosition[1] + Math.sin(state.clock.elapsedTime * 0.3) * 0.5;
    }
  });
  
  // Only show during night/evening
  if (timeOfDay !== 'night' && timeOfDay !== 'evening') {
    return null;
  }
  
  return (
    <mesh ref={moonRef} position={moonPosition}>
      <sphereGeometry args={[2, 16, 16]} />
      <meshStandardMaterial
        color="#FFFACD"
        emissive="#FFFACD"
        emissiveIntensity={0.5}
      />
      {/* Moon glow */}
      <pointLight
        color="#FFFACD"
        intensity={0.3}
        distance={20}
      />
    </mesh>
  );
}

/**
 * Sun component for daytime
 */
export function Sun() {
  const { sunPosition, timeOfDay } = useTimeOfDay();
  const sunRef = useRef<THREE.Mesh>(null);
  
  // Calculate sun position
  const position = useMemo(() => {
    // Sun moves across the sky from east to west
    const angle = sunPosition * Math.PI; // 0 to PI (east to west)
    const x = Math.cos(angle) * 50;
    const y = Math.sin(angle) * 40 + 5;
    const z = -40;
    
    return [x, y, z] as [number, number, number];
  }, [sunPosition]);
  
  // Only show during daytime hours
  if (timeOfDay === 'night' || timeOfDay === 'evening') {
    return null;
  }
  
  // Color based on time
  const sunColor = useMemo(() => {
    if (timeOfDay === 'dawn' || timeOfDay === 'dusk') {
      return '#FF6B6B';
    }
    return '#FFD700';
  }, [timeOfDay]);
  
  return (
    <mesh ref={sunRef} position={position}>
      <sphereGeometry args={[3, 16, 16]} />
      <meshStandardMaterial
        color={sunColor}
        emissive={sunColor}
        emissiveIntensity={1}
      />
      {/* Sun light */}
      <pointLight
        color={sunColor}
        intensity={1}
        distance={100}
      />
    </mesh>
  );
}
