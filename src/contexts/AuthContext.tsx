/**
 * Authentication Context
 * 
 * Provides Firebase authentication state to the app.
 * Handles login, logout, and user registration with backend.
 */
'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { 
  User,
  signInWithGoogle, 
  signInWithEmail, 
  signUpWithEmail, 
  logOut, 
  onAuthChange,
  getIdToken,
  isFirebaseConfigured,
} from '@/lib/firebase';
import { api } from '@/lib/api';

// Types
interface UserInfo {
  id: string;
  email: string;
  displayName: string | null;
  timezone: string;
}

interface AuthState {
  user: User | null;
  userInfo: UserInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

// Create context
const AuthContext = createContext<AuthContextValue | null>(null);

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    userInfo: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  // Register user with backend after Firebase auth
  const registerWithBackend = useCallback(async (user: User): Promise<UserInfo | null> => {
    try {
      const token = await user.getIdToken();
      const response = await api.register(token);
      
      return {
        id: response.user.id,
        email: response.user.email,
        displayName: response.user.display_name || user.displayName,
        timezone: response.user.timezone,
      };
    } catch (error) {
      console.error('Failed to register with backend:', error);
      return null;
    }
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    if (!isFirebaseConfigured()) {
      console.warn('Firebase not configured, auth disabled');
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    const unsubscribe = onAuthChange(async (user) => {
      if (user) {
        // User logged in - register with backend
        const userInfo = await registerWithBackend(user);
        setState({
          user,
          userInfo,
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
      } else {
        // User logged out
        setState({
          user: null,
          userInfo: null,
          isLoading: false,
          isAuthenticated: false,
          error: null,
        });
      }
    });

    return () => unsubscribe();
  }, [registerWithBackend]);

  // Login with Google
  const loginWithGoogle = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await signInWithGoogle();
      // Auth state change listener will handle the rest
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Google login failed';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: message 
      }));
      throw error;
    }
  }, []);

  // Login with email/password
  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await signInWithEmail(email, password);
      // Auth state change listener will handle the rest
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: message 
      }));
      throw error;
    }
  }, []);

  // Register with email/password
  const registerWithEmailHandler = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await signUpWithEmail(email, password);
      // Auth state change listener will handle the rest
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: message 
      }));
      throw error;
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      await logOut();
      // Auth state change listener will handle the rest
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: message 
      }));
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const value: AuthContextValue = {
    ...state,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail: registerWithEmailHandler,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Export for API calls
export { getIdToken };
