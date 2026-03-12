import { currentEmployee } from '../../../data/mockEmployees';
import { LocationPoint } from '../services/locationService';

/**
 * Mock tracking API — simulates backend calls by storing in-memory.
 */

interface TrackingPayload {
    employeeId: string;
    point: LocationPoint;
    sentAt: string;
}

// In-memory store
const locationHistory: TrackingPayload[] = [];
let latestLocation: TrackingPayload | null = null;

/**
 * Mock POST /tracking/location
 */
export async function sendLocationUpdate(point: LocationPoint): Promise<{ success: boolean }> {
    const payload: TrackingPayload = {
        employeeId: currentEmployee.id,
        point,
        sentAt: new Date().toISOString(),
    };

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    latestLocation = payload;
    locationHistory.push(payload);

    // Keep history manageable
    if (locationHistory.length > 500) {
        locationHistory.splice(0, locationHistory.length - 500);
    }

    console.log(`[TrackingAPI] Location sent: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`);
    return { success: true };
}

/**
 * Mock GET /tracking/latest
 */
export function getLatestLocation(): TrackingPayload | null {
    return latestLocation;
}

/**
 * Mock GET /tracking/history
 */
export function getLocationHistory(): TrackingPayload[] {
    return [...locationHistory];
}

/**
 * Clear all stored data (for testing)
 */
export function clearTrackingData(): void {
    locationHistory.length = 0;
    latestLocation = null;
}
