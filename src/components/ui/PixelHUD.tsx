/**
 * Pixel HUD - Retro Status Bar
 * 
 * 8-bit style status display showing user state and last action.
 */
'use client';

import { useCityStore } from '@/stores/cityStore';

interface StatBarProps {
  label: string;
  value: number;
  color: string;
}

function StatBar({ label, value, color }: StatBarProps) {
  const segments = 10;
  const filled = Math.round(value * segments);
  
  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      <span className="w-20 text-right text-white/80">{label}</span>
      <div className="flex gap-0.5">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className="w-2 h-3 border border-white/30"
            style={{
              backgroundColor: i < filled ? color : 'rgba(255,255,255,0.1)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function PixelHUD() {
  const { userState, lastAction, isLoading, completedHabits } = useCityStore();
  
  return (
    <div className="absolute top-4 left-4 z-10">
      {/* Stats Panel */}
      <div className="bg-black/60 backdrop-blur-sm rounded-lg p-4 border-2 border-white/20 space-y-2">
        <h2 className="font-mono text-white text-sm font-bold mb-3 border-b border-white/20 pb-2">
          📊 STATUS
        </h2>
        
        <StatBar label="Consistency" value={userState.consistency} color="#4CAF50" />
        <StatBar label="Momentum" value={userState.momentum} color="#2196F3" />
        <StatBar label="Energy" value={userState.energy} color="#FFC107" />
        <StatBar label="Fatigue" value={userState.fatigue} color="#9C27B0" />
      </div>
      
      {/* Last Action */}
      {lastAction && (
        <div className="mt-3 bg-black/60 backdrop-blur-sm rounded-lg p-3 border-2 border-white/20 max-w-64">
          <div className="font-mono text-xs text-white/60 mb-1">LAST ACTION</div>
          <div className="font-mono text-sm text-white font-bold">
            {lastAction.action.replace('_', ' ')}
          </div>
          <div className="font-mono text-xs text-white/80 mt-1">
            {lastAction.explanation}
          </div>
        </div>
      )}
      
      {/* Loading indicator */}
      {isLoading && (
        <div className="mt-3 font-mono text-xs text-white/60 animate-pulse">
          ⏳ Thinking...
        </div>
      )}
      
      {/* Completed habits today */}
      {completedHabits.length > 0 && (
        <div className="mt-3 bg-black/60 backdrop-blur-sm rounded-lg p-3 border-2 border-green-500/30">
          <div className="font-mono text-xs text-green-400 mb-1">
            ✓ TODAY ({completedHabits.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {completedHabits.map((habit) => (
              <span
                key={habit}
                className="font-mono text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded"
              >
                {habit}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
