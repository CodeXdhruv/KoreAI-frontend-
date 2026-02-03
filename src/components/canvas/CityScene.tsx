/**
 * Main City Scene
 * 
 * Composes all Three.js components into the living city.
 * Includes OrbitControls, dynamic day/night cycle, and building effects.
 */
'use client';

import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

import { VoxelIsland } from './VoxelIsland';
import { PixelTownHall } from './PixelTownHall';
import { PixelArena } from './buildings/PixelArena';
import { PixelLibrary } from './buildings/PixelLibrary';
import { PixelHouse } from './buildings/PixelHouse';
import { PixelShrine } from './buildings/PixelShrine';
import { PixelFarm } from './buildings/PixelFarm';
import { PixelGlow } from '../effects/PixelGlow';
import { IdleAnimations } from '../effects/IdleAnimations';

// Day/night cycle components
import { DynamicSky, Stars, Moon, Sun } from '../effects/DynamicSky';
import { DynamicLighting } from '../effects/DynamicLighting';
import { StreetLights, NightGlowWindows } from '../effects/StreetLights';
import { BuildingWithTooltip } from './BuildingTooltip';
import { useTimeOfDay, useTimeColors } from '@/hooks/useTimeOfDay';

// Camera component with proper lookAt
function IsometricCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      // Set camera position for isometric view
      camera.position.set(10, 10, 10);
      camera.lookAt(0, 0, 0);

      // Configure orthographic frustum
      const aspect = size.width / size.height;
      const frustumSize = 8;
      camera.left = -frustumSize * aspect;
      camera.right = frustumSize * aspect;
      camera.top = frustumSize;
      camera.bottom = -frustumSize;
      camera.near = 0.1;
      camera.far = 100;
      camera.zoom = 1;

      camera.updateProjectionMatrix();
    }
  }, [camera, size]);

  return null;
}

// Dynamic background color based on time of day
function DynamicBackground() {
  const colors = useTimeColors();
  // Use the bottom sky color as background
  const bgColor = colors.sky[colors.sky.length - 1] || colors.sky[0];
  
  return <color attach="background" args={[bgColor]} />;
}

function SceneContent() {
  const { isNight } = useTimeOfDay();

  return (
    <>
      {/* Camera setup */}
      <IsometricCamera />

      {/* Camera controls - allows rotation and zoom */}
      <OrbitControls
        enableRotate={true}
        enableZoom={true}
        enablePan={false}
        minZoom={0.5}
        maxZoom={3}
        minPolarAngle={Math.PI / 6}   // Limit vertical rotation
        maxPolarAngle={Math.PI / 2.5}
        target={[0, 0, 0]}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
      />

      {/* Dynamic background */}
      <DynamicBackground />

      {/* Dynamic sky and celestial objects */}
      <DynamicSky />
      <Stars />
      {isNight ? <Moon /> : <Sun />}

      {/* Dynamic lighting based on time of day */}
      <DynamicLighting />
      {/* <DynamicFog /> */}

      {/* Island base */}
      <VoxelIsland />

      {/* Town Hall (no tooltip - not a habit) */}
      <PixelTownHall />

      {/* Habit Buildings with Hover Tooltips */}
      {/* Arena at [2.5, 1, 0] - tooltip offset includes building position */}
      <BuildingWithTooltip habitType="gym" position={[0, 0, 0]} tooltipOffset={[2.5, 2.5, 0]}>
        <PixelArena />
      </BuildingWithTooltip>

      {/* Library at [-2.5, 1, 0] */}
      <BuildingWithTooltip habitType="study" position={[0, 0, 0]} tooltipOffset={[-2.5, 2.5, 0]}>
        <PixelLibrary />
      </BuildingWithTooltip>

      {/* House at [0, 1, -2.5] */}
      <BuildingWithTooltip habitType="sleep" position={[0, 0, 0]} tooltipOffset={[0, 2.5, -2.5]}>
        <PixelHouse />
      </BuildingWithTooltip>

      {/* Shrine at [0, 1, 2.5] */}
      <BuildingWithTooltip habitType="meditation" position={[0, 0, 0]} tooltipOffset={[0, 2.5, 2.5]}>
        <PixelShrine />
      </BuildingWithTooltip>

      {/* Farm at [2, 1, 2] */}
      <BuildingWithTooltip habitType="diet" position={[0, 0, 0]} tooltipOffset={[2, 2.5, 2]}>
        <PixelFarm />
      </BuildingWithTooltip>

      {/* Night lighting */}
      <StreetLights />
      <NightGlowWindows />

      {/* Effects */}
      <PixelGlow />
      <IdleAnimations />
    </>
  );
}

export function CityScene() {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas
        shadows
        orthographic
        camera={{ position: [10, 10, 10], zoom: 50 }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 1.5]}
      >
        {/* Initial sky color - will be updated dynamically */}
        <color attach="background" args={['#87CEEB']} />

        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
