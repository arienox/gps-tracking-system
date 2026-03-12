import { Geofence } from '../../../data/mockGeofences';
import { currentEmployee } from '../../../data/mockEmployees';

export type AttendanceAction = 'check_in' | 'check_out';

export interface AttendanceLog {
    id: string;
    employeeId: string;
    geofenceId: string;
    geofenceName: string;
    action: AttendanceAction;
    lat: number;
    lng: number;
    distanceFromCenter: number;
    accuracy: number | null;
    capturedAt: string;
    receivedAt: string;
}

// In-memory store
const attendanceLogs: AttendanceLog[] = [];
let idCounter = 0;

/**
 * Mock POST /attendance/check-in or /attendance/check-out
 */
export async function markAttendance(params: {
    geofence: Geofence;
    action: AttendanceAction;
    lat: number;
    lng: number;
    distanceFromCenter: number;
    accuracy: number | null;
}): Promise<{ success: boolean; log: AttendanceLog; error?: string }> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Backend validation: must be within radius
    if (params.distanceFromCenter > params.geofence.radiusMeters) {
        return {
            success: false,
            log: null as any,
            error: `You are ${params.distanceFromCenter.toFixed(0)}m from ${params.geofence.name}. Must be within ${params.geofence.radiusMeters}m.`,
        };
    }

    // Check for duplicate check-in
    if (params.action === 'check_in') {
        const today = new Date().toDateString();
        const existing = attendanceLogs.find(
            (l) =>
                l.employeeId === currentEmployee.id &&
                l.action === 'check_in' &&
                new Date(l.capturedAt).toDateString() === today
        );
        if (existing) {
            return {
                success: false,
                log: null as any,
                error: 'Already checked in today',
            };
        }
    }

    const log: AttendanceLog = {
        id: `att_${++idCounter}`,
        employeeId: currentEmployee.id,
        geofenceId: params.geofence.id,
        geofenceName: params.geofence.name,
        action: params.action,
        lat: params.lat,
        lng: params.lng,
        distanceFromCenter: params.distanceFromCenter,
        accuracy: params.accuracy,
        capturedAt: new Date().toISOString(),
        receivedAt: new Date().toISOString(),
    };

    attendanceLogs.push(log);
    console.log(`[AttendanceAPI] ${params.action}: ${params.geofence.name}`);

    return { success: true, log };
}

/**
 * Mock GET /attendance/today
 */
export function getTodayAttendance(): AttendanceLog[] {
    const today = new Date().toDateString();
    return attendanceLogs.filter(
        (l) =>
            l.employeeId === currentEmployee.id &&
            new Date(l.capturedAt).toDateString() === today
    );
}

/**
 * Mock GET /attendance/history
 */
export function getAttendanceHistory(): AttendanceLog[] {
    return attendanceLogs.filter((l) => l.employeeId === currentEmployee.id);
}

/**
 * Seed some mock history data for the History screen.
 */
export function seedMockHistory(): void {
    if (attendanceLogs.length > 0) return; // Already seeded

    const mockDays = [
        { daysAgo: 1, checkIn: '09:05', checkOut: '17:30', geo: 'Head Office' },
        { daysAgo: 2, checkIn: '08:55', checkOut: '18:00', geo: 'Head Office' },
        { daysAgo: 3, checkIn: '10:00', checkOut: '16:45', geo: 'Client Site – Acme Corp' },
        { daysAgo: 4, checkIn: '09:10', checkOut: '17:15', geo: 'Central Warehouse' },
        { daysAgo: 5, checkIn: '08:45', checkOut: '17:00', geo: 'Head Office' },
    ];

    for (const day of mockDays) {
        const date = new Date();
        date.setDate(date.getDate() - day.daysAgo);

        const [ciH, ciM] = day.checkIn.split(':').map(Number);
        const ciDate = new Date(date);
        ciDate.setHours(ciH, ciM, 0, 0);

        const [coH, coM] = day.checkOut.split(':').map(Number);
        const coDate = new Date(date);
        coDate.setHours(coH, coM, 0, 0);

        attendanceLogs.push({
            id: `att_mock_${++idCounter}`,
            employeeId: currentEmployee.id,
            geofenceId: 'geo_001',
            geofenceName: day.geo,
            action: 'check_in',
            lat: 28.6139,
            lng: 77.209,
            distanceFromCenter: Math.random() * 100,
            accuracy: 10 + Math.random() * 20,
            capturedAt: ciDate.toISOString(),
            receivedAt: ciDate.toISOString(),
        });

        attendanceLogs.push({
            id: `att_mock_${++idCounter}`,
            employeeId: currentEmployee.id,
            geofenceId: 'geo_001',
            geofenceName: day.geo,
            action: 'check_out',
            lat: 28.6139,
            lng: 77.209,
            distanceFromCenter: Math.random() * 100,
            accuracy: 10 + Math.random() * 20,
            capturedAt: coDate.toISOString(),
            receivedAt: coDate.toISOString(),
        });
    }
}
