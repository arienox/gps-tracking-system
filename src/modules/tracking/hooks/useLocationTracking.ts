import { useState, useCallback, useRef, useEffect } from 'react';
import {
    LocationPoint,
    startLocationWatcher,
    stopLocationWatcher,
} from '../services/locationService';
import { sendLocationUpdate } from '../api/trackingApi';

export interface TrackingState {
    isOnDuty: boolean;
    isTracking: boolean;
    currentLocation: LocationPoint | null;
    locationHistory: LocationPoint[];
    lastSentAt: string | null;
    sendCount: number;
    error: string | null;
}

export function useLocationTracking() {
    const [state, setState] = useState<TrackingState>({
        isOnDuty: false,
        isTracking: false,
        currentLocation: null,
        locationHistory: [],
        lastSentAt: null,
        sendCount: 0,
        error: null,
    });

    const historyRef = useRef<LocationPoint[]>([]);

    const handleLocationUpdate = useCallback(async (point: LocationPoint) => {
        // Update local state
        historyRef.current = [...historyRef.current.slice(-99), point]; // Keep last 100

        setState((prev) => ({
            ...prev,
            currentLocation: point,
            locationHistory: historyRef.current,
        }));

        // Send to mock backend
        try {
            await sendLocationUpdate(point);
            setState((prev) => ({
                ...prev,
                lastSentAt: new Date().toISOString(),
                sendCount: prev.sendCount + 1,
                error: null,
            }));
        } catch (err) {
            setState((prev) => ({
                ...prev,
                error: 'Failed to send location update',
            }));
        }
    }, []);

    const toggleOnDuty = useCallback(async () => {
        setState((prev) => {
            const newOnDuty = !prev.isOnDuty;

            if (newOnDuty) {
                // Start tracking
                startLocationWatcher(handleLocationUpdate).catch((err) => {
                    setState((p) => ({
                        ...p,
                        isOnDuty: false,
                        isTracking: false,
                        error: `Could not start tracking: ${err.message}`,
                    }));
                });
                return { ...prev, isOnDuty: true, isTracking: true, error: null };
            } else {
                // Stop tracking
                stopLocationWatcher();
                return { ...prev, isOnDuty: false, isTracking: false, error: null };
            }
        });
    }, [handleLocationUpdate]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopLocationWatcher();
        };
    }, []);

    return {
        ...state,
        toggleOnDuty,
    };
}
