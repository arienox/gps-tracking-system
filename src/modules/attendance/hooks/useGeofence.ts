import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { mockGeofences, Geofence } from '../../../data/mockGeofences';
import { findNearestGeofence, isWithinAllowedWindow } from '../services/geofenceService';
import { getTodayAttendance, AttendanceLog } from '../api/attendanceApi';

export interface GeofenceState {
    currentLat: number | null;
    currentLng: number | null;
    accuracy: number | null;
    nearestGeofence: Geofence | null;
    distanceMeters: number | null;
    isInsideGeofence: boolean;
    isWithinTimeWindow: boolean;
    todayLogs: AttendanceLog[];
    isCheckedIn: boolean;
    loading: boolean;
    error: string | null;
}

export function useGeofence() {
    const [state, setState] = useState<GeofenceState>({
        currentLat: null,
        currentLng: null,
        accuracy: null,
        nearestGeofence: null,
        distanceMeters: null,
        isInsideGeofence: false,
        isWithinTimeWindow: false,
        todayLogs: [],
        isCheckedIn: false,
        loading: true,
        error: null,
    });

    const refreshLocation = useCallback(async () => {
        try {
            setState((prev) => ({ ...prev, loading: true, error: null }));

            const loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const lat = loc.coords.latitude;
            const lng = loc.coords.longitude;
            const accuracy = loc.coords.accuracy;

            const activeGeofences = mockGeofences.filter((g) => g.active);
            const result = findNearestGeofence(lat, lng, activeGeofences);

            const todayLogs = getTodayAttendance();
            const hasCheckIn = todayLogs.some((l) => l.action === 'check_in');
            const hasCheckOut = todayLogs.some((l) => l.action === 'check_out');

            setState({
                currentLat: lat,
                currentLng: lng,
                accuracy,
                nearestGeofence: result?.geofence ?? null,
                distanceMeters: result?.distanceMeters ?? null,
                isInsideGeofence: result?.isInside ?? false,
                isWithinTimeWindow: result?.geofence
                    ? isWithinAllowedWindow(result.geofence)
                    : false,
                todayLogs,
                isCheckedIn: hasCheckIn && !hasCheckOut,
                loading: false,
                error: null,
            });
        } catch (err: any) {
            setState((prev) => ({
                ...prev,
                loading: false,
                error: err.message ?? 'Failed to get location',
            }));
        }
    }, []);

    const refreshTodayLogs = useCallback(() => {
        const todayLogs = getTodayAttendance();
        const hasCheckIn = todayLogs.some((l) => l.action === 'check_in');
        const hasCheckOut = todayLogs.some((l) => l.action === 'check_out');
        setState((prev) => ({
            ...prev,
            todayLogs,
            isCheckedIn: hasCheckIn && !hasCheckOut,
        }));
    }, []);

    useEffect(() => {
        refreshLocation();
    }, [refreshLocation]);

    return {
        ...state,
        refreshLocation,
        refreshTodayLogs,
    };
}
