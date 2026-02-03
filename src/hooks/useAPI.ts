/**
 * API Hook
 * 
 * Provides async action decision with latency-hiding UX.
 */
'use client';

import { useCallback } from 'react';
import { api, APIClient } from '@/lib/api';
import { useCityStore, ActionType, CityEffect } from '@/stores/cityStore';

// Generate a simple user ID (in production, use proper auth)
const getUserId = () => {
    if (typeof window !== 'undefined') {
        let userId = localStorage.getItem('habitcity_user_id');
        if (!userId) {
            userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            localStorage.setItem('habitcity_user_id', userId);
        }
        return userId;
    }
    return 'anonymous';
};

export function useAPI() {
    const { userState, setLoading, setActionResponse, startIdleAnimation } = useCityStore();

    const requestAction = useCallback(async () => {
        const userId = getUserId();

        // Start idle animation immediately (latency hiding)
        startIdleAnimation();
        setLoading(true);

        try {
            const response = await api.decideAction(userId, APIClient.toDTO(userState));

            // Map backend response to frontend types
            setActionResponse({
                action: response.action as ActionType,
                actionId: response.action_id,
                explanation: response.explanation,
                cityEffect: response.city_effect as CityEffect,
                confidence: response.confidence,
            });
        } catch (error) {
            console.error('Failed to get action:', error);
            // On error, stay with idle animation
        } finally {
            setLoading(false);
        }
    }, [userState, setLoading, setActionResponse, startIdleAnimation]);

    return { requestAction };
}
