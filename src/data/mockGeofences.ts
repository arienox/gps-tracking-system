export interface Geofence {
    id: string;
    name: string;
    lat: number;
    lng: number;
    radiusMeters: number;
    type: 'office' | 'warehouse' | 'client_site';
    allowedWindow: { start: string; end: string };
    active: boolean;
}

/**
 * Mock geofences for testing.
 * The first one ("Head Office") uses coordinates near New Delhi center
 * so you can easily test by adjusting to your actual location.
 */
export const mockGeofences: Geofence[] = [
    {
        id: 'geo_001',
        name: 'Head Office',
        lat: 28.6139,     // New Delhi — CHANGE THIS to your actual lat
        lng: 77.2090,     // New Delhi — CHANGE THIS to your actual lng
        radiusMeters: 200,
        type: 'office',
        allowedWindow: { start: '00:00', end: '23:59' },
        active: true,
    },
    {
        id: 'geo_002',
        name: 'Central Warehouse',
        lat: 28.5355,
        lng: 77.3910,
        radiusMeters: 500,
        type: 'warehouse',
        allowedWindow: { start: '00:00', end: '23:59' },
        active: true,
    },
    {
        id: 'geo_003',
        name: 'Client Site – Acme Corp',
        lat: 28.4595,
        lng: 77.0266,
        radiusMeters: 150,
        type: 'client_site',
        allowedWindow: { start: '00:00', end: '23:59' },
        active: true,
    },
];
