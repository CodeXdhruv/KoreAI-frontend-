/**
 * Building Store
 * 
 * Zustand store for building progression state.
 * Manages XP, levels, decay, and visual states for all 5 buildings.
 */
import { create } from 'zustand';
import { api, BuildingState, BuildingUpdate, CityStateResponse } from '@/lib/api';

// Types
export type HabitType = 'gym' | 'study' | 'sleep' | 'meditation' | 'diet';
export type VisualState = 'normal' | 'smoke' | 'small_fire' | 'medium_fire' | 'large_fire';

export interface Building {
  building: string;       // Display name (Arena, Library, etc.)
  habitType: HabitType;
  xp: number;
  level: 1 | 2 | 3 | 4 | 5;
  decayDays: number;
  visualState: VisualState;
  lastCompleted: string | null;
  isAnimating: boolean;
  pendingXpDelta: number;  // For animation
  pendingLevelUp: boolean; // For animation
}

interface BuildingStore {
  // State
  buildings: Record<HabitType, Building>;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  
  // Actions
  loadCityState: () => Promise<void>;
  applyBuildingUpdate: (update: BuildingUpdate) => void;
  setAnimating: (habitType: HabitType, isAnimating: boolean) => void;
  clearAnimations: () => void;
  reset: () => void;
}

// Initial building state
const createDefaultBuilding = (habitType: HabitType, displayName: string): Building => ({
  building: displayName,
  habitType,
  xp: 0,
  level: 1,
  decayDays: 0,
  visualState: 'normal',
  lastCompleted: null,
  isAnimating: false,
  pendingXpDelta: 0,
  pendingLevelUp: false,
});

const initialBuildings: Record<HabitType, Building> = {
  gym: createDefaultBuilding('gym', 'Arena'),
  study: createDefaultBuilding('study', 'Library'),
  sleep: createDefaultBuilding('sleep', 'House'),
  meditation: createDefaultBuilding('meditation', 'Shrine'),
  diet: createDefaultBuilding('diet', 'Farm'),
};

// Store
export const useBuildingStore = create<BuildingStore>((set, get) => ({
  // Initial state
  buildings: { ...initialBuildings },
  isLoading: false,
  isInitialized: false,
  error: null,
  
  // Load city state from backend
  loadCityState: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response: CityStateResponse = await api.getCityState();
      
      // Convert API response to store format
      const buildings = { ...get().buildings };
      
      for (const b of response.buildings) {
        const habitType = b.habit_type as HabitType;
        if (buildings[habitType]) {
          buildings[habitType] = {
            ...buildings[habitType],
            building: b.building,
            xp: b.xp,
            level: b.level as 1 | 2 | 3 | 4 | 5,
            decayDays: b.decay_days,
            visualState: b.visual_state as VisualState,
            lastCompleted: b.last_completed,
            isAnimating: false,
            pendingXpDelta: 0,
            pendingLevelUp: false,
          };
        }
      }
      
      set({ 
        buildings, 
        isLoading: false, 
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      console.error('Failed to load city state:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to load city',
      });
    }
  },
  
  // Apply a building update from habit completion
  applyBuildingUpdate: (update: BuildingUpdate) => {
    const habitType = update.habit_type as HabitType;
    const buildings = { ...get().buildings };
    
    if (buildings[habitType]) {
      buildings[habitType] = {
        ...buildings[habitType],
        building: update.building,
        xp: update.xp,
        level: update.level as 1 | 2 | 3 | 4 | 5,
        decayDays: update.decay_days,
        visualState: update.visual_state as VisualState,
        isAnimating: true,
        pendingXpDelta: update.xp_delta,
        pendingLevelUp: update.level_up,
      };
    }
    
    set({ buildings });
  },
  
  // Set animation state for a building
  setAnimating: (habitType: HabitType, isAnimating: boolean) => {
    const buildings = { ...get().buildings };
    
    if (buildings[habitType]) {
      buildings[habitType] = {
        ...buildings[habitType],
        isAnimating,
        pendingXpDelta: isAnimating ? buildings[habitType].pendingXpDelta : 0,
        pendingLevelUp: isAnimating ? buildings[habitType].pendingLevelUp : false,
      };
    }
    
    set({ buildings });
  },
  
  // Clear all animations
  clearAnimations: () => {
    const buildings = { ...get().buildings };
    
    for (const key of Object.keys(buildings) as HabitType[]) {
      buildings[key] = {
        ...buildings[key],
        isAnimating: false,
        pendingXpDelta: 0,
        pendingLevelUp: false,
      };
    }
    
    set({ buildings });
  },
  
  // Reset store
  reset: () => {
    set({
      buildings: { ...initialBuildings },
      isLoading: false,
      isInitialized: false,
      error: null,
    });
  },
}));

// Selectors
export const selectBuilding = (habitType: HabitType) => 
  (state: BuildingStore) => state.buildings[habitType];

export const selectAllBuildings = (state: BuildingStore) => 
  Object.values(state.buildings);

export const selectTotalXP = (state: BuildingStore) =>
  Object.values(state.buildings).reduce((sum, b) => sum + b.xp, 0);

export const selectAverageLevel = (state: BuildingStore) =>
  Object.values(state.buildings).reduce((sum, b) => sum + b.level, 0) / 5;
