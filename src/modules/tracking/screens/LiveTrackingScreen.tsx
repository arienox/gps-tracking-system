import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { colors } from '../../../theme/colors';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { TrackingStatusCard } from '../components/TrackingStatusCard';

const { width } = Dimensions.get('window');
const MAP_HEIGHT = 320;

export default function LiveTrackingScreen() {
    const tracking = useLocationTracking();
    const mapRef = useRef<MapView>(null);

    // Animate map to new location when it changes
    useEffect(() => {
        if (tracking.currentLocation && mapRef.current) {
            mapRef.current.animateToRegion(
                {
                    latitude: tracking.currentLocation.lat,
                    longitude: tracking.currentLocation.lng,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                },
                500
            );
        }
    }, [tracking.currentLocation]);

    const routeCoords = tracking.locationHistory.map((p) => ({
        latitude: p.lat,
        longitude: p.lng,
    }));

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            bounces={false}
        >
            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={{
                        latitude: tracking.currentLocation?.lat ?? 28.6139,
                        longitude: tracking.currentLocation?.lng ?? 77.209,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                    showsUserLocation={false}
                    showsMyLocationButton={false}
                    customMapStyle={darkMapStyle}
                >
                    {/* Current position marker */}
                    {tracking.currentLocation && (
                        <Marker
                            coordinate={{
                                latitude: tracking.currentLocation.lat,
                                longitude: tracking.currentLocation.lng,
                            }}
                            anchor={{ x: 0.5, y: 0.5 }}
                        >
                            <View style={styles.markerOuter}>
                                <View
                                    style={[
                                        styles.markerInner,
                                        {
                                            backgroundColor: tracking.isOnDuty
                                                ? colors.success
                                                : colors.textMuted,
                                        },
                                    ]}
                                />
                            </View>
                        </Marker>
                    )}

                    {/* Route trail */}
                    {routeCoords.length > 1 && (
                        <Polyline
                            coordinates={routeCoords}
                            strokeColor={colors.primary}
                            strokeWidth={3}
                        />
                    )}
                </MapView>

                {/* Map overlay badge */}
                <View style={styles.mapBadge}>
                    <View
                        style={[
                            styles.mapBadgeDot,
                            { backgroundColor: tracking.isOnDuty ? colors.success : colors.textMuted },
                        ]}
                    />
                    <Text style={styles.mapBadgeText}>
                        {tracking.isOnDuty ? 'Live Tracking' : 'Tracking Paused'}
                    </Text>
                </View>
            </View>

            {/* Status Card */}
            <TrackingStatusCard
                trackingState={tracking}
                onToggle={tracking.toggleOnDuty}
            />

            {/* Location history summary */}
            {tracking.locationHistory.length > 0 && (
                <View style={styles.historyCard}>
                    <Text style={styles.historyTitle}>SESSION STATS</Text>
                    <View style={styles.historyGrid}>
                        <View style={styles.historyItem}>
                            <Text style={styles.historyValue}>{tracking.locationHistory.length}</Text>
                            <Text style={styles.historyLabel}>Points</Text>
                        </View>
                        <View style={styles.historyItem}>
                            <Text style={styles.historyValue}>{tracking.sendCount}</Text>
                            <Text style={styles.historyLabel}>Sent</Text>
                        </View>
                        <View style={styles.historyItem}>
                            <Text style={styles.historyValue}>
                                {tracking.currentLocation?.accuracy?.toFixed(0) ?? '—'}m
                            </Text>
                            <Text style={styles.historyLabel}>Accuracy</Text>
                        </View>
                        <View style={styles.historyItem}>
                            <Text style={styles.historyValue}>
                                {tracking.currentLocation?.speed
                                    ? (tracking.currentLocation.speed * 3.6).toFixed(1)
                                    : '0.0'}
                            </Text>
                            <Text style={styles.historyLabel}>km/h</Text>
                        </View>
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

// Dark map style for Google Maps
const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#1d2c4d' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#8ec3b9' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1a3646' }] },
    {
        featureType: 'administrative.country',
        elementType: 'geometry.stroke',
        stylers: [{ color: '#4b6878' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry',
        stylers: [{ color: '#304a7d' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry.stroke',
        stylers: [{ color: '#255763' }],
    },
    {
        featureType: 'water',
        elementType: 'geometry.fill',
        stylers: [{ color: '#0e1626' }],
    },
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    contentContainer: {
        paddingBottom: 32,
    },
    mapContainer: {
        height: MAP_HEIGHT,
        margin: 16,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    markerOuter: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(79, 70, 229, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    markerInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: colors.white,
    },
    mapBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface + 'E0',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        gap: 6,
    },
    mapBadgeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    mapBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    historyCard: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    historyTitle: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.8,
        marginBottom: 12,
    },
    historyGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    historyItem: {
        alignItems: 'center',
        flex: 1,
    },
    historyValue: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
    historyLabel: {
        fontSize: 11,
        color: colors.textSecondary,
        marginTop: 2,
    },
});
