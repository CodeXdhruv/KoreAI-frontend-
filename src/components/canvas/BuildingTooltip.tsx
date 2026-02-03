/**
 * Building Tooltip Component
 * 
 * Shows building info (name, XP, level) when hovering over buildings.
 * Uses drei's Html component to render DOM elements in 3D space.
 */
'use client';

import { useState, useCallback } from 'react';
import { Html } from '@react-three/drei';
import { useBuildingStore, HabitType, Building } from '@/stores/buildingStore';

// XP thresholds for level progress bar
const XP_THRESHOLDS = {
  1: 0,
  2: 100,
  3: 350,
  4: 850,
  5: 1850,
};

interface BuildingTooltipProps {
  habitType: HabitType;
  position: [number, number, number];
  tooltipOffset: [number, number, number];
  children: React.ReactNode;
}

/**
 * Wrapper component that adds hover tooltip to a building
 */
export function BuildingWithTooltip({ habitType, position, tooltipOffset, children }: BuildingTooltipProps) {
  const [isHovered, setIsHovered] = useState(false);
  const building = useBuildingStore((state) => state.buildings[habitType]);
  
  const handlePointerEnter = useCallback(() => {
    setIsHovered(true);
    document.body.style.cursor = 'pointer';
  }, []);
  
  const handlePointerLeave = useCallback(() => {
    setIsHovered(false);
    document.body.style.cursor = 'auto';
  }, []);
  
  // Calculate XP progress to next level
  const getXpProgress = (b: Building) => {
    if (b.level >= 5) return 100;
    const currentThreshold = XP_THRESHOLDS[b.level as keyof typeof XP_THRESHOLDS];
    const nextThreshold = XP_THRESHOLDS[(b.level + 1) as keyof typeof XP_THRESHOLDS];
    const progress = ((b.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    return Math.max(0, Math.min(100, progress));
  };
  
  // Get level stars
  const getLevelStars = (level: number) => {
    return '★'.repeat(level) + '☆'.repeat(5 - level);
  };
  
  // Get visual state emoji
  const getStateEmoji = (state: string) => {
    switch (state) {
      case 'normal': return '✨';
      case 'smoke': return '💨';
      case 'small_fire': return '🔥';
      case 'medium_fire': return '🔥🔥';
      case 'large_fire': return '🔥🔥🔥';
      default: return '';
    }
  };
  
  return (
    <group
      position={position}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      {children}
      
      {/* Tooltip */}
      {isHovered && building && (
        <Html
          position={tooltipOffset}
          center
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '3px',
              padding: '4px 8px',
              fontFamily: 'monospace',
              color: 'white',
              fontSize: '12px',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: '#FFD700' }}>
              {building.building}
            </span>
            <span style={{ color: '#666', margin: '0 4px' }}>|</span>
            <span style={{ color: '#8BC34A' }}>
              Lv.{building.level}
            </span>
            <span style={{ color: '#666', margin: '0 4px' }}>|</span>
            <span style={{ color: '#aaa' }}>
              {building.xp} XP
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Standalone tooltip for buildings without wrapper
 */
export function BuildingTooltip({ 
  building, 
  visible,
  position = [0, 2, 0],
}: { 
  building: Building | null;
  visible: boolean;
  position?: [number, number, number];
}) {
  if (!visible || !building) return null;
  
  const getXpProgress = () => {
    if (building.level >= 5) return 100;
    const currentThreshold = XP_THRESHOLDS[building.level as keyof typeof XP_THRESHOLDS];
    const nextThreshold = XP_THRESHOLDS[(building.level + 1) as keyof typeof XP_THRESHOLDS];
    return ((building.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  };
  
  return (
    <Html position={position} center distanceFactor={10}>
      <div className="building-tooltip">
        <h3>{building.building}</h3>
        <p>Level {building.level} | {building.xp} XP</p>
        <div className="xp-bar">
          <div style={{ width: `${getXpProgress()}%` }} />
        </div>
      </div>
    </Html>
  );
}
