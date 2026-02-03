/**
 * Pixel House Component (Sleep habit)
 * 
 * Cozy house for sleep/rest habits.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
    wall: '#F5DEB3',
    wallDark: '#DEB887',
    roof: '#CD853F',
    chimney: '#8B4513',
    door: '#654321',
    window: '#87CEEB',
    windowGlow: '#FFFACD',
};

export function PixelHouse() {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (groupRef.current) {
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5 + 2) * 0.02;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0.6, -2.5]}>
            {/* Main house body */}
            <mesh position={[0, 0.35, 0]} castShadow>
                <boxGeometry args={[0.8, 0.7, 0.7]} />
                <meshStandardMaterial color={COLORS.wall} flatShading />
            </mesh>

            {/* Roof (pyramid) */}
            <mesh position={[0, 0.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[0.6, 0.5, 4]} />
                <meshStandardMaterial color={COLORS.roof} flatShading />
            </mesh>

            {/* Chimney */}
            <mesh position={[0.25, 1, 0.15]} castShadow>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color={COLORS.chimney} flatShading />
            </mesh>

            {/* Door */}
            <mesh position={[0, 0.2, 0.36]}>
                <boxGeometry args={[0.2, 0.35, 0.02]} />
                <meshStandardMaterial color={COLORS.door} flatShading />
            </mesh>

            {/* Window - with warm glow (sleeping inside) */}
            <mesh position={[0.25, 0.45, 0.36]}>
                <boxGeometry args={[0.15, 0.15, 0.02]} />
                <meshStandardMaterial
                    color={COLORS.window}
                    emissive={COLORS.windowGlow}
                    emissiveIntensity={0.5}
                    flatShading
                />
            </mesh>

            {/* Side window */}
            <mesh position={[0.41, 0.45, 0]}>
                <boxGeometry args={[0.02, 0.15, 0.15]} />
                <meshStandardMaterial
                    color={COLORS.window}
                    emissive={COLORS.windowGlow}
                    emissiveIntensity={0.3}
                    flatShading
                />
            </mesh>
        </group>
    );
}
