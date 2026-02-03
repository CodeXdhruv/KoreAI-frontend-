/**
 * Time of Day Hook
 * 
 * Determines the current time period based on browser's local time.
 * Used for dynamic day/night cycle in the city.
 * 
 * Zero backend cost - runs entirely in browser.
 */
'use client';

import { useState, useEffect, useMemo } from 'react';

// Time periods throughout the day
export type TimeOfDay =
    | 'night'      // 00:00 - 05:00
    | 'dawn'       // 05:00 - 07:00 (sunrise)
    | 'morning'    // 07:00 - 10:00
    | 'day'        // 10:00 - 16:00
    | 'afternoon'  // 16:00 - 18:00
    | 'dusk'       // 18:00 - 20:00 (sunset)
    | 'evening';   // 20:00 - 24:00

export interface TimeState {
    timeOfDay: TimeOfDay;
    hour: number;           // 0-23
    minute: number;         // 0-59
    sunPosition: number;    // 0-1 (0 = horizon, 1 = zenith)
    transitionProgress: number; // Progress within current period (0-1)
    isNight: boolean;       // Convenience flag
    isDawn: boolean;        // Convenience flag
    isDusk: boolean;        // Convenience flag
}

// Time boundaries for each period
const TIME_BOUNDARIES = {
    night: { start: 0, end: 5 },
    dawn: { start: 5, end: 7 },
    morning: { start: 7, end: 10 },
    day: { start: 10, end: 16 },
    afternoon: { start: 16, end: 18 },
    dusk: { start: 18, end: 20 },
    evening: { start: 20, end: 24 },
};

/**
 * Calculate time state from current time
 */
function calculateTimeState(): TimeState {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    // Determine time of day
    let timeOfDay: TimeOfDay;
    let periodStart: number;
    let periodEnd: number;

    if (hour >= 0 && hour < 5) {
        timeOfDay = 'night';
        periodStart = 0;
        periodEnd = 5;
    } else if (hour >= 5 && hour < 7) {
        timeOfDay = 'dawn';
        periodStart = 5;
        periodEnd = 7;
    } else if (hour >= 7 && hour < 10) {
        timeOfDay = 'morning';
        periodStart = 7;
        periodEnd = 10;
    } else if (hour >= 10 && hour < 16) {
        timeOfDay = 'day';
        periodStart = 10;
        periodEnd = 16;
    } else if (hour >= 16 && hour < 18) {
        timeOfDay = 'afternoon';
        periodStart = 16;
        periodEnd = 18;
    } else if (hour >= 18 && hour < 20) {
        timeOfDay = 'dusk';
        periodStart = 18;
        periodEnd = 20;
    } else {
        timeOfDay = 'evening';
        periodStart = 20;
        periodEnd = 24;
    }

    // Calculate transition progress within period
    const currentTimeInHours = hour + minute / 60;
    const periodDuration = periodEnd - periodStart;
    const transitionProgress = (currentTimeInHours - periodStart) / periodDuration;

    // Calculate sun position (0 at horizon, 1 at zenith)
    // Sun rises at 6, peaks at 12, sets at 18
    let sunPosition: number;
    if (hour >= 6 && hour < 12) {
        // Morning: rising
        sunPosition = (hour - 6) / 6;
    } else if (hour >= 12 && hour < 18) {
        // Afternoon: falling
        sunPosition = 1 - (hour - 12) / 6;
    } else {
        // Night: below horizon
        sunPosition = 0;
    }

    return {
        timeOfDay,
        hour,
        minute,
        sunPosition,
        transitionProgress: Math.max(0, Math.min(1, transitionProgress)),
        isNight: timeOfDay === 'night' || timeOfDay === 'evening',
        isDawn: timeOfDay === 'dawn',
        isDusk: timeOfDay === 'dusk',
    };
}

/**
 * Hook to get current time of day state
 * Updates every minute
 */
export function useTimeOfDay(): TimeState {
    const [time, setTime] = useState<TimeState>(() => calculateTimeState());

    useEffect(() => {
        // Update immediately
        // Update immediately handled by useState initializer

        // Update every minute
        const interval = setInterval(() => {
            setTime(calculateTimeState());
        }, 60000); // 1 minute

        return () => clearInterval(interval);
    }, []);

    return time;
}

/**
 * Color configurations for each time period
 */
export interface TimeColors {
    sky: string[];           // Gradient colors for sky
    ambient: string;         // Ambient light color
    directional: string;     // Directional light color
    ambientIntensity: number;
    directionalIntensity: number;
    fogColor: string;
    fogDensity: number;
}

export const TIME_COLORS: Record<TimeOfDay, TimeColors> = {
    night: {
        sky: ['#0a0a1a', '#1a1a3a', '#0a0a1a'],
        ambient: '#6080b0',
        directional: '#8099bb',
        ambientIntensity: 0.5,
        directionalIntensity: 0.3,
        fogColor: '#0a0a1a',
        fogDensity: 0.01,
    },
    dawn: {
        sky: ['#FF6B6B', '#FFE66D', '#87CEEB'],
        ambient: '#FFB347',
        directional: '#FFCC80',
        ambientIntensity: 0.5,
        directionalIntensity: 0.6,
        fogColor: '#FFE4B8',
        fogDensity: 0.01,
    },
    morning: {
        sky: ['#87CEEB', '#E0F4FF', '#87CEEB'],
        ambient: '#FFF8E7',
        directional: '#FFFDE7',
        ambientIntensity: 0.6,
        directionalIntensity: 0.9,
        fogColor: '#E0F4FF',
        fogDensity: 0.005,
    },
    day: {
        sky: ['#87CEEB', '#ADD8E6', '#87CEEB'],
        ambient: '#FFFFFF',
        directional: '#FFFDE7',
        ambientIntensity: 0.7,
        directionalIntensity: 1.2,
        fogColor: '#E0F4FF',
        fogDensity: 0.003,
    },
    afternoon: {
        sky: ['#87CEEB', '#FFD93D', '#87CEEB'],
        ambient: '#FFD700',
        directional: '#FFA500',
        ambientIntensity: 0.6,
        directionalIntensity: 1.0,
        fogColor: '#FFEFD5',
        fogDensity: 0.005,
    },
    dusk: {
        sky: ['#FF6B6B', '#C44569', '#1a1a3a'],
        ambient: '#FF7F50',
        directional: '#FF6347',
        ambientIntensity: 0.4,
        directionalIntensity: 0.5,
        fogColor: '#8B4513',
        fogDensity: 0.01,
    },
    evening: {
        sky: ['#1a1a3a', '#0f0f2a', '#0a0a1a'],
        ambient: '#4a6890',
        directional: '#6080a0',
        ambientIntensity: 0.45,
        directionalIntensity: 0.3,
        fogColor: '#1a1a3a',
        fogDensity: 0.008,
    },
};

/**
 * Hook to get current time-based colors
 */
export function useTimeColors(): TimeColors {
    const { timeOfDay } = useTimeOfDay();

    return useMemo(() => TIME_COLORS[timeOfDay], [timeOfDay]);
}
