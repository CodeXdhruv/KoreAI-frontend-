/**
 * Voxel Island Component
 * 
 * The floating base of HabitCity - blocky 8-bit aesthetic.
 * Multi-layered terrain with grass, dirt, rock, and roads.
 */
'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Enhanced 8-bit color palette with more realistic tones
const COLORS = {
  // Grass variations for realism
  grass1: '#5B8A3C',      // Rich green
  grass2: '#6B9A4C',      // Medium green
  grass3: '#4A7A2C',      // Dark green
  grass4: '#7BAA5C',      // Light green
  
  // Road colors
  road: '#4A4A4A',        // Asphalt gray
  roadDark: '#3A3A3A',    // Darker road
  roadEdge: '#5A5A5A',    // Road edge
  roadMark: '#E8E8E8',    // Road markings
  
  // Terrain layers
  dirt: '#8B6914',        // Brown
  dirtDark: '#7A5A0A',    // Darker brown
  rock: '#6B6B6B',        // Gray
  rockDark: '#4A4A4A',    // Dark gray
  rockLight: '#7B7B7B',   // Light rock
  
  // Details
  water: '#4FA4D8',       // Light blue
  flower1: '#FF6B8A',     // Pink flower
  flower2: '#FFD93D',     // Yellow flower
  flower3: '#A78BFA',     // Purple flower
};

interface VoxelBlockProps {
  position: [number, number, number];
  color: string;
  size?: [number, number, number];
  receiveShadow?: boolean;
  castShadow?: boolean;
}

function VoxelBlock({ position, color, size = [1, 1, 1], receiveShadow = true, castShadow = true }: VoxelBlockProps) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow={receiveShadow}>
      <boxGeometry args={size} />
      <meshStandardMaterial 
        color={color} 
        flatShading 
        roughness={0.85}
        metalness={0}
      />
    </mesh>
  );
}

// Road segment component
function RoadSegment({ start, end, width = 0.8 }: { start: [number, number, number]; end: [number, number, number]; width?: number }) {
  const length = Math.sqrt(
    Math.pow(end[0] - start[0], 2) + 
    Math.pow(end[2] - start[2], 2)
  );
  const midX = (start[0] + end[0]) / 2;
  const midZ = (start[2] + end[2]) / 2;
  const angle = Math.atan2(end[2] - start[2], end[0] - start[0]);
  
  return (
    <group position={[midX, 0.52, midZ]} rotation={[0, -angle, 0]}>
      {/* Main road surface */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length + 0.2, width]} />
        <meshStandardMaterial color={COLORS.road} roughness={0.9} />
      </mesh>
      {/* Road markings */}
      {length > 1 && (
        <>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[length * 0.3, 0.05]} />
            <meshStandardMaterial color={COLORS.roadMark} roughness={0.5} />
          </mesh>
        </>
      )}
    </group>
  );
}

// Small decoration flowers/bushes
function Decoration({ position, type }: { position: [number, number, number]; type: 'flower' | 'bush' | 'rock' }) {
  const colors = [COLORS.flower1, COLORS.flower2, COLORS.flower3];
  const colorIndex = Math.floor(Math.random() * colors.length);
  
  if (type === 'flower') {
    return (
      <group position={position}>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshStandardMaterial color={colors[colorIndex]} flatShading />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.1, 4]} />
          <meshStandardMaterial color="#3D6B2D" flatShading />
        </mesh>
      </group>
    );
  }
  
  if (type === 'bush') {
    return (
      <group position={position}>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial color={COLORS.grass1} flatShading />
        </mesh>
        <mesh position={[0.08, 0.06, 0.05]}>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshStandardMaterial color={COLORS.grass2} flatShading />
        </mesh>
      </group>
    );
  }
  
  return (
    <mesh position={position}>
      <boxGeometry args={[0.15, 0.1, 0.12]} />
      <meshStandardMaterial color={COLORS.rockLight} flatShading />
    </mesh>
  );
}

export function VoxelIsland() {
  const groupRef = useRef<THREE.Group>(null);
  
  // Gentle floating animation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.03;
    }
  });
  
  // Generate terrain with memoization for performance
  const { grassBlocks, dirtBlocks, rockBlocks, decorations } = useMemo(() => {
    const grass: { pos: [number, number, number]; color: string }[] = [];
    const dirt: { pos: [number, number, number]; color: string }[] = [];
    const rocks: { pos: [number, number, number]; color: string }[] = [];
    const decos: { pos: [number, number, number]; type: 'flower' | 'bush' | 'rock' }[] = [];
    
    // Road positions - we'll skip grass here
    const isRoadTile = (x: number, z: number) => {
      // Cross-shaped roads from center
      if (Math.abs(x) <= 0.6 && z >= -3 && z <= 3) return true; // North-South main road
      if (Math.abs(z) <= 0.6 && x >= -3 && x <= 3) return true; // East-West main road
      return false;
    };
    
    // Main platform - grass layer with natural variation
    const grassColors = [COLORS.grass1, COLORS.grass2, COLORS.grass3, COLORS.grass4];
    
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        const distFromCenter = Math.sqrt(x * x + z * z);
        
        // Create natural rounded edges with some randomness
        const edgeThreshold = 4.2 + (Math.random() * 0.3 - 0.15);
        
        if (distFromCenter <= edgeThreshold) {
          // Skip road positions for grass
          if (!isRoadTile(x, z)) {
            // Natural grass color variation
            const colorIndex = Math.floor(Math.random() * grassColors.length);
            grass.push({ 
              pos: [x, 0, z], 
              color: grassColors[colorIndex]
            });
            
            // Add random decorations (flowers, bushes) on some grass tiles
            if (Math.random() > 0.85 && distFromCenter > 1.5) {
              const types: ('flower' | 'bush' | 'rock')[] = ['flower', 'flower', 'bush', 'rock'];
              const type = types[Math.floor(Math.random() * types.length)];
              decos.push({
                pos: [x + (Math.random() * 0.3 - 0.15), 0.5, z + (Math.random() * 0.3 - 0.15)],
                type
              });
            }
          }
        }
      }
    }
    
    // Dirt layer underneath with variation
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 3; z++) {
        const distFromCenter = Math.sqrt(x * x + z * z);
        if (distFromCenter <= 3.5) {
          const dirtColor = Math.random() > 0.5 ? COLORS.dirt : COLORS.dirtDark;
          dirt.push({ pos: [x, -1, z], color: dirtColor });
        }
      }
    }
    
    // Rock base (tapered) with texture variation
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        const distFromCenter = Math.sqrt(x * x + z * z);
        if (distFromCenter <= 2.2) {
          const rockColors = [COLORS.rock, COLORS.rockDark, COLORS.rockLight];
          const rockColor = rockColors[Math.floor(Math.random() * rockColors.length)];
          rocks.push({ pos: [x, -2, z], color: rockColor });
        }
      }
    }
    
    // Tapered bottom rocks
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        const rockColor = Math.random() > 0.5 ? COLORS.rock : COLORS.rockDark;
        rocks.push({ pos: [x, -3, z], color: rockColor });
      }
    }
    
    // Bottom point
    rocks.push({ pos: [0, -4, 0], color: COLORS.rockDark });
    
    return { grassBlocks: grass, dirtBlocks: dirt, rockBlocks: rocks, decorations: decos };
  }, []);
  
  return (
    <group ref={groupRef}>
      {/* Grass tiles */}
      {grassBlocks.map((block, i) => (
        <VoxelBlock 
          key={`grass-${i}`} 
          position={block.pos} 
          color={block.color}
        />
      ))}
      
      {/* Dirt layer */}
      {dirtBlocks.map((block, i) => (
        <VoxelBlock 
          key={`dirt-${i}`} 
          position={block.pos} 
          color={block.color}
        />
      ))}
      
      {/* Rock base */}
      {rockBlocks.map((block, i) => (
        <VoxelBlock 
          key={`rock-${i}`} 
          position={block.pos} 
          color={block.color}
        />
      ))}
      
      {/* Roads - cross pattern from center */}
      <RoadSegment start={[0, 0.51, 0]} end={[0, 0.51, 3]} width={1.2} />   {/* North */}
      <RoadSegment start={[0, 0.51, 0]} end={[0, 0.51, -3]} width={1.2} />  {/* South */}
      <RoadSegment start={[0, 0.51, 0]} end={[3, 0.51, 0]} width={1.2} />   {/* East */}
      <RoadSegment start={[0, 0.51, 0]} end={[-3, 0.51, 0]} width={1.2} />  {/* West */}
      
      {/* Road intersection - central plaza */}
      <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.7, 8]} />
        <meshStandardMaterial color={COLORS.roadDark} roughness={0.9} />
      </mesh>
      
      {/* Decorations */}
      {decorations.map((deco, i) => (
        <Decoration key={`deco-${i}`} position={deco.pos} type={deco.type} />
      ))}
      
      {/* Small decorative water puddle */}
      <mesh position={[-2.5, 0.52, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 8]} />
        <meshStandardMaterial 
          color={COLORS.water} 
          transparent 
          opacity={0.7}
          roughness={0.1}
        />
      </mesh>
      
      {/* Pond stones around water */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <mesh 
            key={`stone-${i}`} 
            position={[-2.5 + Math.cos(rad) * 0.4, 0.55, 2.5 + Math.sin(rad) * 0.4]}
          >
            <sphereGeometry args={[0.08, 5, 5]} />
            <meshStandardMaterial color={COLORS.rockLight} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}
