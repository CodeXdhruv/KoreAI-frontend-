/**
 * Warm-up Hook
 * 
 * Pings the backend on load and periodically to prevent cold starts.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

const WARMUP_INTERVAL = 10 * 60 * 1000; // 10 minutes

export function useWarmup() {
    const [isBackendReady, setIsBackendReady] = useState(false);
    const [modelLoaded, setModelLoaded] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const ping = async () => {
        try {
            const health = await api.health();
            setIsBackendReady(health.status === 'healthy');
            setModelLoaded(health.model_loaded);
        } catch (error) {
            console.warn('Backend warm-up ping failed:', error);
            setIsBackendReady(false);
        }
    };

    useEffect(() => {
        // Initial ping
        ping();

        // Periodic warm-up
        intervalRef.current = setInterval(ping, WARMUP_INTERVAL);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    return { isBackendReady, modelLoaded, ping };
}
