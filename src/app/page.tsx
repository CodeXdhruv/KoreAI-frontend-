/**
 * HabitCity - Main Page
 * 
 * The living isometric city that adapts to your habits.
 * Requires authentication to access.
 */
'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useWarmup } from '@/hooks/useWarmup';
import { useAuth } from '@/contexts/AuthContext';
import { useBuildingStore } from '@/stores/buildingStore';
import { PixelHUD } from '@/components/ui/PixelHUD';
import { HabitButtons } from '@/components/ui/HabitButtons';
import { LoginPage } from '@/components/auth/LoginPage';

// Dynamic import for Three.js (no SSR)
const CityScene = dynamic(
  () => import('@/components/canvas/CityScene').then(mod => mod.CityScene),
  { ssr: false }
);

// Loading screen component
function LoadingScreen() {
  return (
    <div 
      className="w-screen h-screen flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      }}
    >
      <div className="text-center">
        <div className="font-mono text-4xl text-white mb-4 animate-pulse">
          🏰
        </div>
        <p className="font-mono text-white/60">
          Loading HabitCity...
        </p>
      </div>
    </div>
  );
}

// Main city UI component
function CityUI() {
  const { isBackendReady, modelLoaded } = useWarmup();
  const { logout, userInfo } = useAuth();
  const { loadCityState, isInitialized } = useBuildingStore();
  
  // Load city state on mount
  useEffect(() => {
    if (!isInitialized) {
      loadCityState();
    }
  }, [isInitialized, loadCityState]);
  
  useEffect(() => {
    // Log backend status
    if (isBackendReady) {
      console.log('🏰 HabitCity backend connected', { modelLoaded });
    }
  }, [isBackendReady, modelLoaded]);
  
  return (
    <main className="relative w-screen h-screen overflow-hidden scanlines">
      {/* Three.js City */}
      <div className="canvas-container">
        <CityScene />
      </div>
      
      {/* UI Overlay */}
      <PixelHUD />
      <HabitButtons />
      
      {/* Header */}
      <div className="absolute top-4 right-4 z-10 text-right">
        <h1 className="font-mono text-2xl font-bold text-white glow-text">
          🏰 HabitCity
        </h1>
        <p className="font-mono text-xs text-white/60">
          Your habits shape your city
        </p>
        
        {/* User info */}
        {userInfo && (
          <div className="mt-2 bg-black/40 backdrop-blur-sm rounded px-3 py-1 inline-block">
            <span className="font-mono text-xs text-white/80">
              {userInfo.displayName || userInfo.email}
            </span>
            <button
              onClick={logout}
              className="ml-3 font-mono text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
        
        {/* Backend status indicator */}
        <div className="mt-2 flex items-center justify-end gap-2">
          <div 
            className={`w-2 h-2 rounded-full ${
              isBackendReady ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'
            }`}
          />
          <span className="font-mono text-xs text-white/40">
            {isBackendReady ? 'AI Ready' : 'Connecting...'}
          </span>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 text-center hidden sm:block">
        <p className="font-mono text-xs text-white/40">
          Complete habits to see your city transform ✨
        </p>
      </div>
    </main>
  );
}

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Show loading screen while checking auth
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }
  
  // Show city if authenticated
  return <CityUI />;
}
