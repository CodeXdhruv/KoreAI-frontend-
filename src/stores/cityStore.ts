/**
 * HabitCity State Store (Zustand)
 * 
 * Manages user state, city visuals, and API interactions.
 */
import { create } from 'zustand';

// Action types from backend
export type ActionType = 'GENTLE_RESET' | 'EASIER_DAY' | 'REWARD_BOOST' | 'STEADY_PROGRESS';

// City effect types
export type CityEffect = 'upgrade_building' | 'simplify_building' | 'add_fog' | 'idle';

// Habit types
export type HabitType = 'gym' | 'study' | 'sleep' | 'meditation' | 'diet';

// User state (5D vector)
export interface UserState {
  consistency: number;
  momentum: number;
  energy: number;
  failureRate: number;
  fatigue: number;
}

// API response
export interface ActionResponse {
  action: ActionType;
  actionId: number;
  explanation: string;
  cityEffect: CityEffect;
  confidence: number | null;
}

// City visual state
export interface CityVisualState {
  currentEffect: CityEffect;
  glowIntensity: number;
  fogDensity: number;
  buildingScale: number;
  isAnimating: boolean;
}

// Store state
interface CityStore {
  // User state
  userState: UserState;
  
  // City visuals
  visuals: CityVisualState;
  
  // Last action response
  lastAction: ActionResponse | null;
  
  // Loading state
  isLoading: boolean;
  
  // Completed habits today
  completedHabits: HabitType[];
  
  // Actions
  updateUserState: (partial: Partial<UserState>) => void;
  completeHabit: (habit: HabitType) => void;
  setVisualEffect: (effect: CityEffect) => void;
  setActionResponse: (response: ActionResponse) => void;
  setLoading: (loading: boolean) => void;
  startIdleAnimation: () => void;
  resetDay: () => void;
}

// Initial user state
const initialUserState: UserState = {
  consistency: 0.5,
  momentum: 0.5,
  energy: 0.7,
  failureRate: 0.2,
  fatigue: 0.3,
};

// Initial visual state
const initialVisuals: CityVisualState = {
  currentEffect: 'idle',
  glowIntensity: 0,
  fogDensity: 0,
  buildingScale: 1,
  isAnimating: false,
};

export const useCityStore = create<CityStore>((set, get) => ({
  userState: initialUserState,
  visuals: initialVisuals,
  lastAction: null,
  isLoading: false,
  completedHabits: [],
  
  updateUserState: (partial) => {
    set((state) => ({
      userState: { ...state.userState, ...partial },
    }));
  },
  
  completeHabit: (habit) => {
    const state = get();
    if (!state.completedHabits.includes(habit)) {
      // Update completed habits
      set({ completedHabits: [...state.completedHabits, habit] });
      
      // Boost momentum and consistency
      set((s) => ({
        userState: {
          ...s.userState,
          momentum: Math.min(1, s.userState.momentum + 0.1),
          consistency: Math.min(1, s.userState.consistency + 0.05),
          fatigue: Math.min(1, s.userState.fatigue + 0.05),
        },
      }));
    }
  },
  
  setVisualEffect: (effect) => {
    set((state) => {
      const newVisuals = { ...state.visuals, currentEffect: effect, isAnimating: true };
      
      // Adjust visual parameters based on effect
      switch (effect) {
        case 'upgrade_building':
          newVisuals.glowIntensity = 1;
          newVisuals.fogDensity = 0;
          newVisuals.buildingScale = 1.1;
          break;
        case 'simplify_building':
          newVisuals.glowIntensity = 0;
          newVisuals.fogDensity = 0;
          newVisuals.buildingScale = 0.9;
          break;
        case 'add_fog':
          newVisuals.glowIntensity = 0;
          newVisuals.fogDensity = 0.5;
          newVisuals.buildingScale = 1;
          break;
        case 'idle':
        default:
          newVisuals.glowIntensity = 0;
          newVisuals.fogDensity = 0;
          newVisuals.buildingScale = 1;
          break;
      }
      
      return { visuals: newVisuals };
    });
    
    // Reset animation flag after transition
    setTimeout(() => {
      set((state) => ({
        visuals: { ...state.visuals, isAnimating: false },
      }));
    }, 1000);
  },
  
  setActionResponse: (response) => {
    set({ lastAction: response });
    get().setVisualEffect(response.cityEffect);
  },
  
  setLoading: (loading) => {
    set({ isLoading: loading });
  },
  
  startIdleAnimation: () => {
    set((state) => ({
      visuals: { ...state.visuals, currentEffect: 'idle', isAnimating: true },
    }));
  },
  
  resetDay: () => {
    set({
      completedHabits: [],
      visuals: initialVisuals,
      lastAction: null,
    });
  },
}));
