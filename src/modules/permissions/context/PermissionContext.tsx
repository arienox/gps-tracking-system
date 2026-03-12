import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as Location from 'expo-location';

export type PermissionState = {
    foreground: Location.PermissionStatus | null;
    background: Location.PermissionStatus | null;
};

type PermissionContextType = {
    permissionState: PermissionState;
    foregroundGranted: boolean;
    backgroundGranted: boolean;
    loading: boolean;
    checked: boolean;
    requestForeground: () => Promise<Location.PermissionStatus>;
    requestBackground: () => Promise<Location.PermissionStatus>;
    recheckPermissions: () => Promise<void>;
};

const PermissionContext = createContext<PermissionContextType | null>(null);

export function PermissionProvider({ children }: { children: React.ReactNode }) {
    const [permissionState, setPermissionState] = useState<PermissionState>({
        foreground: null,
        background: null,
    });
    const [loading, setLoading] = useState(false);
    const [checked, setChecked] = useState(false);

    const recheckPermissions = useCallback(async () => {
        const fg = await Location.getForegroundPermissionsAsync();
        const bg = await Location.getBackgroundPermissionsAsync();
        setPermissionState({
            foreground: fg.status,
            background: bg.status,
        });
        setChecked(true);
    }, []);

    useEffect(() => {
        recheckPermissions();
    }, [recheckPermissions]);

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

    return (
        <PermissionContext.Provider
            value={{
                permissionState,
                foregroundGranted,
                backgroundGranted,
                loading,
                checked,
                requestForeground,
                requestBackground,
                recheckPermissions,
            }}
        >
            {children}
        </PermissionContext.Provider>
    );
}

export function usePermissionContext() {
    const ctx = useContext(PermissionContext);
    if (!ctx) {
        throw new Error('usePermissionContext must be used within PermissionProvider');
    }
    return ctx;
}
