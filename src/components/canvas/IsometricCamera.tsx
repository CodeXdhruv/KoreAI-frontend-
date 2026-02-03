/**
 * Isometric Camera Component
 * 
 * Fixed 45° isometric view like Clash of Clans.
 * No user camera controls - purely observational.
 */
'use client';

import { useRef, useEffect } from 'react';
import { OrthographicCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface IsometricCameraProps {
  zoom?: number;
  position?: [number, number, number];
}

export function IsometricCamera({ 
  zoom = 50,
  position = [10, 10, 10] 
}: IsometricCameraProps) {
  const cameraRef = useRef<THREE.OrthographicCamera>(null);
  const { size } = useThree();
  
  useEffect(() => {
    if (cameraRef.current) {
      // Look at the center of the scene
      cameraRef.current.lookAt(0, 0, 0);
      cameraRef.current.updateProjectionMatrix();
    }
  }, []);
  
  const aspect = size.width / size.height;
  
  return (
    <OrthographicCamera
      ref={cameraRef}
      makeDefault
      zoom={zoom}
      position={position}
      left={-aspect * 10}
      right={aspect * 10}
      top={10}
      bottom={-10}
      near={0.1}
      far={1000}
    />
  );
}
