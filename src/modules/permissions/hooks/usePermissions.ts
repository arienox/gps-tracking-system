import * as Location from 'expo-location';
import { useState, useCallback } from 'react';

export type PermissionState = {
    foreground: Location.PermissionStatus | null;
    background: Location.PermissionStatus | null;
};

export function usePermissions() {
    const [permissionState, setPermissionState] = useState<PermissionState>({
        foreground: null,
        background: null,
    });
    const [loading, setLoading] = useState(false);

    const checkPermissions = useCallback(async () => {
        const fg = await Location.getForegroundPermissionsAsync();
        const bg = await Location.getBackgroundPermissionsAsync();
        setPermissionState({
            foreground: fg.status,
            background: bg.status,
        });
        return { foreground: fg.status, background: bg.status };
    }, []);

    const requestForeground = useCallback(async () => {
        setLoading(true);
        const result = await Location.requestForegroundPermissionsAsync();
        setPermissionState((prev) => ({ ...prev, foreground: result.status }));
        setLoading(false);
        return result.status;
    }, []);

    const requestBackground = useCallback(async () => {
        setLoading(true);
        const result = await Location.requestBackgroundPermissionsAsync();
        setPermissionState((prev) => ({ ...prev, background: result.status }));
        setLoading(false);
        return result.status;
    }, []);

    const foregroundGranted = permissionState.foreground === Location.PermissionStatus.GRANTED;
    const backgroundGranted = permissionState.background === Location.PermissionStatus.GRANTED;

    return {
        permissionState,
        foregroundGranted,
        backgroundGranted,
        loading,
        checkPermissions,
        requestForeground,
        requestBackground,
    };
}
