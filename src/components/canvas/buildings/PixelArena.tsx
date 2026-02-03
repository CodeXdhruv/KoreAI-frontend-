/**
 * Pixel Arena Component (Gym habit)
 * 
 * Training arena for physical exercise habits.
 */
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COLORS = {
    stone: '#A0A0A0',
    stoneDark: '#808080',
    sand: '#E8D4A0',
    red: '#CC4444',
    wood: '#8B6914',
};

export function PixelArena() {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (groupRef.current) {
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.02;
        }
    });

    return (
        <group ref={groupRef} position={[2.5, 0.6, 0]}>
            {/* Arena base */}
            <mesh position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.6, 0.7, 0.2, 6]} />
                <meshStandardMaterial color={COLORS.sand} flatShading />
            </mesh>

            {/* Stone pillars */}
            {[0, 60, 120, 180, 240, 300].map((angle, i) => {
                const rad = (angle * Math.PI) / 180;
                const x = Math.cos(rad) * 0.5;
                const z = Math.sin(rad) * 0.5;
                return (
                    <mesh key={i} position={[x, 0.35, z]} castShadow>
                        <boxGeometry args={[0.1, 0.5, 0.1]} />
                        <meshStandardMaterial color={i % 2 === 0 ? COLORS.stone : COLORS.stoneDark} flatShading />
                    </mesh>
                );
            })}

            {/* Training dummy */}
            <mesh position={[0, 0.35, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.4, 6]} />
                <meshStandardMaterial color={COLORS.wood} flatShading />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
                <sphereGeometry args={[0.1, 6, 6]} />
                <meshStandardMaterial color={COLORS.red} flatShading />
            </mesh>
        </group>
    );
}
