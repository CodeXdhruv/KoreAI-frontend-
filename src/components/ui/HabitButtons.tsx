/**
 * Habit Buttons - Retro style action buttons
 * 
 * Chunky pixel buttons for completing habits.
 */
'use client';

import { useCityStore, HabitType } from '@/stores/cityStore';
import { useAPI } from '@/hooks/useAPI';

interface HabitButtonProps {
  habit: HabitType;
  icon: string;
  label: string;
  color: string;
}

function HabitButton({ habit, icon, label, color }: HabitButtonProps) {
  const { completeHabit, completedHabits, isLoading } = useCityStore();
  const { requestAction } = useAPI();
  
  const isCompleted = completedHabits.includes(habit);
  
  const handleClick = async () => {
    if (isCompleted || isLoading) return;
    
    // Complete the habit
    completeHabit(habit);
    
    // Request AI action (with latency hiding)
    await requestAction();
  };
  
  return (
    <button
      onClick={handleClick}
      disabled={isCompleted || isLoading}
      className={`
        relative
        font-mono text-sm font-bold
        px-4 py-3
        border-4
        transition-all duration-100
        active:translate-y-1
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isCompleted 
          ? 'bg-green-600 border-green-800 text-white' 
          : `bg-gradient-to-b from-white/20 to-transparent border-white/30 text-white hover:border-white/60`
        }
      `}
      style={{
        boxShadow: isCompleted 
          ? 'inset 0 2px 4px rgba(0,0,0,0.3)' 
          : `4px 4px 0 ${color}`,
        borderRadius: '4px',
      }}
    >
      <span className="text-lg mr-2">{icon}</span>
      <span>{label}</span>
      {isCompleted && <span className="ml-2">✓</span>}
    </button>
  );
}

export function HabitButtons() {
  const habits: HabitButtonProps[] = [
    { habit: 'gym', icon: '🏋️', label: 'Gym', color: '#E53935' },
    { habit: 'study', icon: '📚', label: 'Study', color: '#1E88E5' },
    { habit: 'sleep', icon: '😴', label: 'Sleep', color: '#7B1FA2' },
    { habit: 'meditation', icon: '🧘', label: 'Meditate', color: '#43A047' },
    { habit: 'diet', icon: '🥗', label: 'Eat Well', color: '#FB8C00' },
  ];
  
  return (
    <div className="absolute bottom-4 left-0 right-0 z-10 px-4 flex justify-center w-full">
      <div className="bg-black/60 backdrop-blur-sm rounded-lg p-3 border-2 border-white/20 w-full max-w-md max-h-[40vh] overflow-y-auto scrollbar-hide">
        <h2 className="font-mono text-white text-xs text-center mb-2 opacity-60 sticky top-0 bg-black/40 backdrop-blur-md py-1 z-20 rounded">
          TAP TO COMPLETE HABIT
        </h2>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 justify-center">
          {habits.map((habit) => (
            <HabitButton key={habit.habit} {...habit} />
          ))}
        </div>
      </div>
    </div>
  );
}
