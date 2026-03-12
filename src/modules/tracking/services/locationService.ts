import * as Location from 'expo-location';

export interface LocationPoint {
    lat: number;
    lng: number;
    accuracy: number | null;
    speed: number | null;
    heading: number | null;
    capturedAt: string;
    altitude: number | null;
}

let locationSubscription: Location.LocationSubscription | null = null;

/**
 * Start watching the user's position in the foreground.
 * Uses high accuracy with throttling (every 5s or 10m movement).
 */
export async function startLocationWatcher(
    onUpdate: (point: LocationPoint) => void
): Promise<void> {
    if (locationSubscription) {
        console.log('[LocationService] Already watching – ignoring duplicate start');
        return;
    }

    locationSubscription = await Location.watchPositionAsync(
        {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,       // minimum 5 seconds between updates
            distanceInterval: 10,     // minimum 10 meters between updates
        },
        (loc) => {
            const point: LocationPoint = {
                lat: loc.coords.latitude,
                lng: loc.coords.longitude,
                accuracy: loc.coords.accuracy,
                speed: loc.coords.speed,
                heading: loc.coords.heading,
                altitude: loc.coords.altitude,
                capturedAt: new Date(loc.timestamp).toISOString(),
            };
            onUpdate(point);
        }
    );

    console.log('[LocationService] Watcher started');
}

/**
 * Stop the active location watcher.
 */
export function stopLocationWatcher(): void {
    if (locationSubscription) {
        locationSubscription.remove();
        locationSubscription = null;
        console.log('[LocationService] Watcher stopped');
    }
}

/**
 * Get a single current location snapshot.
 */
export async function getCurrentLocation(): Promise<LocationPoint> {
    const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
    });

    return {
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        accuracy: loc.coords.accuracy,
        speed: loc.coords.speed,
        heading: loc.coords.heading,
        altitude: loc.coords.altitude,
        capturedAt: new Date(loc.timestamp).toISOString(),
    };
}
