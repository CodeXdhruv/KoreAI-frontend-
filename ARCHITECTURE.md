# HabitCity Frontend Architecture

This document explains how the frontend works, including user interactions and how buildings are added/modified based on habit completion.

---

## Table of Contents

1. [User Interaction Flow](#user-interaction-flow)
2. [Building System](#building-system)
3. [State Management](#state-management)
4. [Visual Effects](#visual-effects)
5. [Camera Controls](#camera-controls)
6. [Adding New Buildings](#adding-new-buildings)

---

## User Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as HabitButtons
    participant Store as Zustand Store
    participant API as Backend API
    participant Scene as CityScene

    User->>UI: Clicks "Gym" button
    UI->>Store: completeHabit('gym')
    Store->>Store: Update completedHabits
    Store->>Scene: Trigger idle animation (immediate)
    
    UI->>API: POST /decide-action
    Note right of API: PPO Model inference
    API-->>Store: {action: "REWARD_BOOST", city_effect: "add_glow"}
    
    Store->>Store: setLastAction()
    Store->>Store: Apply city effect
    Store->>Scene: Trigger visual effect (glow/fog)
```

### Step-by-Step

1. **User taps habit button** → `HabitButtons.tsx` calls `completeHabit(habit)`
2. **Immediate feedback** → Idle animations start right away (latency hiding)
3. **API call** → `useAPI` hook sends state to backend
4. **AI decision** → PPO model returns action + city_effect
5. **Visual update** → Scene applies glow, fog, or other effects

---

## Building System

### Current Buildings

| Building | Habit | Position | File |
|----------|-------|----------|------|
| Town Hall | Overall Streak | `[0, 0.5, 0]` | `PixelTownHall.tsx` |
| Arena | Gym | `[-2.5, 0.5, 1]` | `PixelArena.tsx` |
| Library | Study | `[2.5, 0.5, 1]` | `PixelLibrary.tsx` |
| House | Sleep | `[-1.5, 0.5, -2]` | `PixelHouse.tsx` |
| Shrine | Meditation | `[1.5, 0.5, -2]` | `PixelShrine.tsx` |
| Farm | Diet | `[0, 0.5, 2.5]` | `PixelFarm.tsx` |

### Building Behavior

Each building can respond to habit completion:

```tsx
// Example: Building scales up when habit is completed
const scale = habitCompleted ? 1.2 : 1.0;
<group scale={[scale, scale, scale]}>
  {/* building geometry */}
</group>
```

---

## State Management

### Zustand Store (`cityStore.ts`)

```typescript
interface CityState {
  // User metrics (0-1 range)
  userState: {
    consistency: number;
    momentum: number;
    energy: number;
    failureRate: number;
    fatigue: number;
  };
  
  // Completed habits today
  completedHabits: HabitType[];
  
  // Current visual effect
  currentEffect: CityEffect;
  
  // Last AI action
  lastAction: ActionResponse | null;
  
  // Loading state
  isLoading: boolean;
}
```

### Actions

- `completeHabit(habit)` - Mark habit as done, update metrics
- `setEffect(effect)` - Trigger visual effect (glow, fog, etc.)
- `setLastAction(action)` - Store AI response
- `reset()` - Clear daily progress

---

## Visual Effects

### Effect Mapping

| AI Action | City Effect | Visual |
|-----------|-------------|--------|
| `COMPENSATE_REWARD` | `add_glow` | Golden particles rise |
| `LOWER_GOAL` | `simplify` | Buildings scale down |
| `NEUTRAL_WAIT` | `idle` | Clouds, birds animate |
| `SOFT_PENALTY` | `add_fog` | Soft fog overlay |

### Effect Components

- **PixelGlow** - Particle system for rewards
- **RetroFog** - Fog plane for penalties
- **IdleAnimations** - Ambient clouds and birds

---

## Camera Controls

The camera uses `OrbitControls` from drei:

| Action | Control |
|--------|---------|
| Rotate | Left-click + drag |
| Zoom | Scroll wheel |
| Pan | Disabled (keeps focus on city) |

### Limits

- Vertical rotation: 30° to 72° (keeps isometric feel)
- Zoom: 0.5x to 3x

---

## Adding New Buildings

### Step 1: Create Building Component

Create a new file in `src/components/canvas/buildings/`:

```tsx
// PixelNewBuilding.tsx
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/stores/cityStore';

export function PixelNewBuilding() {
  const groupRef = useRef<THREE.Group>(null);
  const { completedHabits } = useCityStore();
  
  const isCompleted = completedHabits.includes('newHabit');
  
  // Subtle bobbing animation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime) * 0.02;
    }
  });
  
  return (
    <group ref={groupRef} position={[x, 0.5, z]}>
      {/* Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1, 0.8, 1]} />
        <meshStandardMaterial color="#8B4513" flatShading />
      </mesh>
      
      {/* Roof */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <coneGeometry args={[0.7, 0.5, 4]} />
        <meshStandardMaterial color="#CD853F" flatShading />
      </mesh>
      
      {/* Glow when completed */}
      {isCompleted && (
        <pointLight color="#FFD700" intensity={0.5} distance={2} />
      )}
    </group>
  );
}
```

### Step 2: Add to Scene

Update `CityScene.tsx`:

```tsx
import { PixelNewBuilding } from './buildings/PixelNewBuilding';

// In SceneContent:
<PixelNewBuilding />
```

### Step 3: Add Habit Type

Update `cityStore.ts`:

```typescript
export type HabitType = 'gym' | 'study' | 'sleep' | 'meditation' | 'diet' | 'newHabit';
```

### Step 4: Add Button

Update `HabitButtons.tsx`:

```tsx
const habits = [
  // ...existing habits
  { habit: 'newHabit', icon: '🆕', label: 'New Habit', color: '#9C27B0' },
];
```

---

## File Structure

```
src/
├── app/
│   ├── page.tsx          # Main page with Canvas
│   └── globals.css       # Retro styling
├── components/
│   ├── canvas/
│   │   ├── CityScene.tsx      # Main scene composition
│   │   ├── VoxelIsland.tsx    # Floating island base
│   │   ├── PixelTownHall.tsx  # Central building
│   │   └── buildings/         # Individual habit buildings
│   ├── effects/
│   │   ├── PixelGlow.tsx      # Reward effect
│   │   ├── RetroFog.tsx       # Penalty effect
│   │   └── IdleAnimations.tsx # Ambient effects
│   └── ui/
│       ├── PixelHUD.tsx       # Status display
│       └── HabitButtons.tsx   # Habit completion buttons
├── stores/
│   └── cityStore.ts       # Zustand state management
├── hooks/
│   ├── useAPI.ts          # Backend communication
│   └── useWarmup.ts       # Backend warm-up ping
└── lib/
    └── api.ts             # API client
```

---

## Key Concepts

1. **Latency Hiding**: Animations start immediately, API response updates visuals async
2. **State-Driven Rendering**: Buildings/effects respond to Zustand store changes
3. **Retro Aesthetic**: `flatShading`, stepped animations, limited palette
4. **Safety Rules**: Backend prevents punishment spirals via anti-collapse clamping
