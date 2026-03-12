import React from 'react';
import { View, Text, StyleSheet, Switch, Platform } from 'react-native';
import { colors } from '../../../theme/colors';
import { TrackingState } from '../hooks/useLocationTracking';
import { usePermissionContext } from '../../permissions/context/PermissionContext';

interface Props {
    trackingState: TrackingState;
    onToggle: () => void;
}

export function TrackingStatusCard({ trackingState, onToggle }: Props) {
    const { foregroundGranted, backgroundGranted } = usePermissionContext();
    const {
        isOnDuty,
        isTracking,
        currentLocation,
        lastSentAt,
        sendCount,
        error,
    } = trackingState;

    const formatTime = (iso: string | null) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    return (
        <View style={styles.container}>
            {/* On-duty toggle row */}
            <View style={styles.toggleRow}>
                <View style={styles.toggleLabelContainer}>
                    <View style={[styles.statusDot, { backgroundColor: isOnDuty ? colors.success : colors.textMuted }]} />
                    <Text style={styles.toggleLabel}>
                        {isOnDuty ? 'On Duty' : 'Off Duty'}
                    </Text>
                </View>
                <Switch
                    value={isOnDuty}
                    onValueChange={onToggle}
                    trackColor={{ false: colors.surfaceLight, true: colors.success + '60' }}
                    thumbColor={isOnDuty ? colors.success : colors.textMuted}
                    ios_backgroundColor={colors.surfaceLight}
                />
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Status grid */}
            <View style={styles.grid}>
                <StatusItem
                    label="TRACKING"
                    value={isTracking ? 'Active' : 'Inactive'}
                    valueColor={isTracking ? colors.success : colors.textMuted}
                />
                <StatusItem
                    label="LOCATION"
                    value={foregroundGranted ? 'Granted' : 'Denied'}
                    valueColor={foregroundGranted ? colors.success : colors.danger}
                />
                <StatusItem
                    label="BACKGROUND"
                    value={backgroundGranted ? 'Enabled' : 'Off'}
                    valueColor={backgroundGranted ? colors.success : colors.warning}
                />
                <StatusItem
                    label="UPDATES"
                    value={`${sendCount}`}
                    valueColor={colors.info}
                />
            </View>

            {/* Last location info */}
            {currentLocation && (
                <>
                    <View style={styles.divider} />
                    <View style={styles.locationInfo}>
                        <Text style={styles.locationLabel}>Last Position</Text>
                        <Text style={styles.locationValue}>
                            {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                        </Text>
                        <View style={styles.locationMeta}>
                            <Text style={styles.metaText}>
                                Accuracy: {currentLocation.accuracy?.toFixed(0) ?? '—'}m
                            </Text>
                            <Text style={styles.metaText}>
                                Speed: {currentLocation.speed?.toFixed(1) ?? '—'} m/s
                            </Text>
                            <Text style={styles.metaText}>
                                Sent: {formatTime(lastSentAt)}
                            </Text>
                        </View>
                    </View>
                </>
            )}

            {/* Error banner */}
            {error && (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>⚠️ {error}</Text>
                </View>
            )}

            {/* Battery warning */}
            {isOnDuty && Platform.OS === 'android' && (
                <View style={styles.batteryWarning}>
                    <Text style={styles.batteryText}>
                        🔋 Disable battery optimization for this app to prevent tracking interruptions
                    </Text>
                </View>
            )}
        </View>
    );
}

function StatusItem({
    label,
    value,
    valueColor,
}: {
    label: string;
    value: string;
    valueColor: string;
}) {
    return (
        <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>{label}</Text>
            <Text style={[styles.statusValue, { color: valueColor }]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    toggleLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    toggleLabel: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 14,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    statusItem: {
        width: '47%',
        backgroundColor: colors.surfaceLight,
        borderRadius: 10,
        padding: 12,
    },
    statusLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    statusValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    locationInfo: {
        gap: 4,
    },
    locationLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.8,
    },
    locationValue: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
    locationMeta: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 6,
    },
    metaText: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    errorBanner: {
        marginTop: 12,
        backgroundColor: colors.danger + '15',
        borderRadius: 8,
        padding: 10,
        borderWidth: 1,
        borderColor: colors.danger + '30',
    },
    errorText: {
        fontSize: 12,
        color: colors.danger,
        textAlign: 'center',
    },
    batteryWarning: {
        marginTop: 12,
        backgroundColor: colors.warning + '15',
        borderRadius: 8,
        padding: 10,
        borderWidth: 1,
        borderColor: colors.warning + '30',
    },
    batteryText: {
        fontSize: 11,
        color: colors.warning,
        textAlign: 'center',
        lineHeight: 16,
    },
});
