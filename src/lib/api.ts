/**
 * API Client for HabitCity Backend
 * 
 * Handles all API calls including authentication and progression.
 */

import { getIdToken } from '@/lib/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ============================================
// Types
// ============================================

export interface UserStateDTO {
  consistency: number;
  momentum: number;
  energy: number;
  failure_rate: number;
  fatigue: number;
}

export interface DecideActionRequest {
  user_id: string;
  state: UserStateDTO;
}

export interface DecideActionResponse {
  action: string;
  action_id: number;
  explanation: string;
  city_effect: string;
  confidence: number | null;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  version: string;
  db_initialized?: boolean;
  firebase_initialized?: boolean;
}

// Building & Progression Types
export interface BuildingState {
  building: string;
  habit_type: string;
  xp: number;
  level: number;
  decay_days: number;
  visual_state: string;
  last_completed: string | null;
}

export interface CityStateResponse {
  buildings: BuildingState[];
}

export interface UserResponse {
  id: string;
  email: string;
  display_name: string | null;
  timezone: string;
  created_at: string;
}

export interface RegisterResponse {
  user: UserResponse;
  city_state: CityStateResponse;
  is_new_user: boolean;
}

export interface BuildingUpdate {
  building: string;
  habit_type: string;
  xp: number;
  xp_delta: number;
  level: number;
  level_up: boolean;
  old_level: number;
  decay_days: number;
  visual_state: string;
}

export interface CompleteHabitResponse {
  action: string;
  action_id: number;
  explanation: string;
  city_effect: string;
  building_update: BuildingUpdate;
}

// ============================================
// API Client
// ============================================

export class APIClient {
  private baseUrl: string;
  
  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }
  
  /**
   * Get auth headers with Firebase token
   */
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await getIdToken();
    if (!token) {
      return { 'Content-Type': 'application/json' };
    }
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }
  
  /**
   * Get AI action recommendation based on user state
   */
  async decideAction(userId: string, state: UserStateDTO): Promise<DecideActionResponse> {
    const response = await fetch(`${this.baseUrl}/decide-action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        state,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return response.json();
  }
  
  /**
   * Health check / warm-up ping
   */
  async health(): Promise<HealthResponse> {
    const response = await fetch(`${this.baseUrl}/health`);
    
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    
    return response.json();
  }
  
  // ============================================
  // New: Protected Endpoints
  // ============================================
  
  /**
   * Register user with backend (called after Firebase auth)
   */
  async register(token: string, timezone: string = 'UTC'): Promise<RegisterResponse> {
    const response = await fetch(`${this.baseUrl}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ timezone }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(error.detail || `Registration failed: ${response.status}`);
    }
    
    return response.json();
  }
  
  /**
   * Get city state (all buildings with progression)
   */
  async getCityState(): Promise<CityStateResponse> {
    const headers = await this.getAuthHeaders();
    
    const response = await fetch(`${this.baseUrl}/city-state`, {
      method: 'GET',
      headers,
    });
    
    if (!response.ok) {
      throw new Error(`Failed to get city state: ${response.status}`);
    }
    
    return response.json();
  }
  
  /**
   * Complete a habit and get progression update
   */
  async completeHabit(habitType: string): Promise<CompleteHabitResponse> {
    const headers = await this.getAuthHeaders();
    
    const response = await fetch(`${this.baseUrl}/complete-habit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ habit_type: habitType }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Failed to complete habit' }));
      throw new Error(error.detail || `Failed to complete habit: ${response.status}`);
    }
    
    return response.json();
  }
  
  /**
   * Convert frontend state to backend DTO format
   */
  static toDTO(state: {
    consistency: number;
    momentum: number;
    energy: number;
    failureRate: number;
    fatigue: number;
  }): UserStateDTO {
    return {
      consistency: state.consistency,
      momentum: state.momentum,
      energy: state.energy,
      failure_rate: state.failureRate,
      fatigue: state.fatigue,
    };
  }
}

// Singleton instance
export const api = new APIClient();
