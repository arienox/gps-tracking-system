import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { Geofence } from '../../../data/mockGeofences';

interface Props {
    geofence: Geofence | null;
    distanceMeters: number | null;
    isInside: boolean;
    isWithinTimeWindow: boolean;
    accuracy: number | null;
}

export function GeofenceCard({
    geofence,
    distanceMeters,
    isInside,
    isWithinTimeWindow,
    accuracy,
}: Props) {
    if (!geofence) {
        return (
            <View style={styles.container}>
                <Text style={styles.noDataText}>No geofences configured</Text>
            </View>
        );
    }

    const formatDistance = (meters: number): string => {
        if (meters < 1000) return `${meters.toFixed(0)}m`;
        return `${(meters / 1000).toFixed(1)}km`;
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'office': return '🏢';
            case 'warehouse': return '🏭';
            case 'client_site': return '🤝';
            default: return '📍';
        }
    };

    const progressPercent = distanceMeters
        ? Math.max(0, Math.min(1, 1 - distanceMeters / (geofence.radiusMeters * 3)))
        : 0;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>NEAREST ZONE</Text>
                <View
                    style={[
                        styles.statusChip,
                        { backgroundColor: isInside ? colors.success + '20' : colors.danger + '20' },
                    ]}
                >
                    <Text
                        style={[
                            styles.statusChipText,
                            { color: isInside ? colors.success : colors.danger },
                        ]}
                    >
                        {isInside ? '● Inside' : '○ Outside'}
                    </Text>
                </View>
            </View>

            {/* Zone info */}
            <View style={styles.zoneRow}>
                <View style={styles.zoneIcon}>
                    <Text style={styles.zoneEmoji}>{getTypeIcon(geofence.type)}</Text>
                </View>
                <View style={styles.zoneInfo}>
                    <Text style={styles.zoneName}>{geofence.name}</Text>
                    <Text style={styles.zoneType}>
                        {geofence.type.replace('_', ' ').toUpperCase()} · Radius {geofence.radiusMeters}m
                    </Text>
                </View>
            </View>

            {/* Distance bar */}
            <View style={styles.distanceSection}>
                <View style={styles.distanceHeader}>
                    <Text style={styles.distanceLabel}>Distance</Text>
                    <Text
                        style={[
                            styles.distanceValue,
                            { color: isInside ? colors.success : colors.textPrimary },
                        ]}
                    >
                        {distanceMeters != null ? formatDistance(distanceMeters) : '—'}
                    </Text>
                </View>
                <View style={styles.progressBar}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${progressPercent * 100}%`,
                                backgroundColor: isInside ? colors.success : colors.primary,
                            },
                        ]}
                    />
                </View>
            </View>

            {/* Status pills */}
            <View style={styles.pillRow}>
                <View
                    style={[
                        styles.pill,
                        { backgroundColor: isWithinTimeWindow ? colors.success + '15' : colors.warning + '15' },
                    ]}
                >
                    <Text
                        style={[
                            styles.pillText,
                            { color: isWithinTimeWindow ? colors.success : colors.warning },
                        ]}
                    >
                        {isWithinTimeWindow ? '🕐 Within hours' : '🕐 Outside hours'}
                    </Text>
                </View>
                <View style={[styles.pill, { backgroundColor: colors.info + '15' }]}>
                    <Text style={[styles.pillText, { color: colors.info }]}>
                        📡 ±{accuracy?.toFixed(0) ?? '—'}m
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    noDataText: {
        fontSize: 14,
        color: colors.textMuted,
        textAlign: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    title: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.8,
    },
    statusChip: {
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    statusChipText: {
        fontSize: 12,
        fontWeight: '600',
    },
    zoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    zoneIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    zoneEmoji: {
        fontSize: 22,
    },
    zoneInfo: {
        flex: 1,
    },
    zoneName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    zoneType: {
        fontSize: 11,
        color: colors.textSecondary,
        marginTop: 2,
        letterSpacing: 0.3,
    },
    distanceSection: {
        marginBottom: 14,
    },
    distanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    distanceLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    distanceValue: {
        fontSize: 16,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },
    progressBar: {
        height: 6,
        backgroundColor: colors.surfaceLight,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    pillRow: {
        flexDirection: 'row',
        gap: 8,
    },
    pill: {
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    pillText: {
        fontSize: 11,
        fontWeight: '500',
    },
});
