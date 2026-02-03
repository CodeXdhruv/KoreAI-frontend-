/**
 * Pixel Shrine Component (Meditation habit)
 * 
 * Zen shrine for meditation/mindfulness habits.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
    stone: '#C0C0C0',
    stoneDark: '#A0A0A0',
    wood: '#8B7355',
    roof: '#2F4F4F',
    gold: '#FFD700',
    water: '#87CEEB',
};

export function PixelShrine() {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (groupRef.current) {
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4 + 3) * 0.02;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0.6, 2.5]}>
            {/* Stone base */}
            <mesh position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.6, 0.2, 6]} />
                <meshStandardMaterial color={COLORS.stone} flatShading />
            </mesh>

            {/* Main shrine body */}
            <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[0.5, 0.4, 0.4]} />
                <meshStandardMaterial color={COLORS.wood} flatShading />
            </mesh>

            {/* Roof (pagoda-style) */}
            <mesh position={[0, 0.7, 0]} castShadow>
                <boxGeometry args={[0.7, 0.1, 0.6]} />
                <meshStandardMaterial color={COLORS.roof} flatShading />
            </mesh>

            {/* Roof tips (upturned corners) */}
            <mesh position={[0.35, 0.75, 0]} rotation={[0, 0, Math.PI / 6]}>
                <boxGeometry args={[0.1, 0.02, 0.02]} />
                <meshStandardMaterial color={COLORS.roof} flatShading />
            </mesh>
            <mesh position={[-0.35, 0.75, 0]} rotation={[0, 0, -Math.PI / 6]}>
                <boxGeometry args={[0.1, 0.02, 0.02]} />
                <meshStandardMaterial color={COLORS.roof} flatShading />
            </mesh>

            {/* Golden orb (enlightenment) */}
            <mesh position={[0, 0.85, 0]}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial
                    color={COLORS.gold}
                    emissive={COLORS.gold}
                    emissiveIntensity={0.3}
                    flatShading
                />
            </mesh>

            {/* Small meditation pool */}
            <mesh position={[0, 0.01, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.2, 6]} />
                <meshStandardMaterial
                    color={COLORS.water}
                    transparent
                    opacity={0.6}
                    roughness={0.1}
                />
            </mesh>

            {/* Stone lanterns */}
            <mesh position={[-0.4, 0.2, 0.3]} castShadow>
                <boxGeometry args={[0.1, 0.3, 0.1]} />
                <meshStandardMaterial color={COLORS.stoneDark} flatShading />
            </mesh>
            <mesh position={[0.4, 0.2, 0.3]} castShadow>
                <boxGeometry args={[0.1, 0.3, 0.1]} />
                <meshStandardMaterial color={COLORS.stoneDark} flatShading />
            </mesh>
        </group>
    );
}
