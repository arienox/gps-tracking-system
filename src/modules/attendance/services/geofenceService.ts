import { Geofence } from '../../../data/mockGeofences';

/**
 * Calculate the Haversine distance between two GPS coordinates.
 * @returns distance in meters
 */
export function haversineDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
): number {
    const R = 6371000; // Earth radius in meters
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

/**
 * Check if current coordinates are inside a geofence.
 */
export function isWithinGeofence(
    currentLat: number,
    currentLng: number,
    geofence: Geofence
): boolean {
    const dist = haversineDistance(currentLat, currentLng, geofence.lat, geofence.lng);
    return dist <= geofence.radiusMeters;
}

/**
 * Get the distance from current position to a geofence center.
 */
export function getDistanceToGeofence(
    currentLat: number,
    currentLng: number,
    geofence: Geofence
): number {
    return haversineDistance(currentLat, currentLng, geofence.lat, geofence.lng);
}

/**
 * Find the nearest geofence from a list and return it with distance.
 */
export function findNearestGeofence(
    currentLat: number,
    currentLng: number,
    geofences: Geofence[]
): { geofence: Geofence; distanceMeters: number; isInside: boolean } | null {
    if (geofences.length === 0) return null;

    let nearest: Geofence = geofences[0];
    let minDist = getDistanceToGeofence(currentLat, currentLng, geofences[0]);

    for (let i = 1; i < geofences.length; i++) {
        const dist = getDistanceToGeofence(currentLat, currentLng, geofences[i]);
        if (dist < minDist) {
            minDist = dist;
            nearest = geofences[i];
        }
    }

    return {
        geofence: nearest,
        distanceMeters: minDist,
        isInside: minDist <= nearest.radiusMeters,
    };
}

/**
 * Check if current time falls within the geofence's allowed attendance window.
 */
export function isWithinAllowedWindow(geofence: Geofence): boolean {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = geofence.allowedWindow.start.split(':').map(Number);
    const [endH, endM] = geofence.allowedWindow.end.split(':').map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}
