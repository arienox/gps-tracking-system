import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from 'react-native';
import { colors } from '../../../theme/colors';
import { useGeofence } from '../hooks/useGeofence';
import { AttendanceStatusCard } from '../components/AttendanceStatusCard';
import { GeofenceCard } from '../components/GeofenceCard';
import { markAttendance } from '../api/attendanceApi';

export default function AttendanceHomeScreen() {
    const geo = useGeofence();
    const [actionLoading, setActionLoading] = useState(false);

    const handleAttendanceAction = async (action: 'check_in' | 'check_out') => {
        if (!geo.nearestGeofence || geo.currentLat === null || geo.currentLng === null) {
            Alert.alert('Error', 'Location not available. Please try again.');
            return;
        }

        setActionLoading(true);
        const result = await markAttendance({
            geofence: geo.nearestGeofence,
            action,
            lat: geo.currentLat,
            lng: geo.currentLng,
            distanceFromCenter: geo.distanceMeters ?? 0,
            accuracy: geo.accuracy,
        });

        setActionLoading(false);

        if (result.success) {
            geo.refreshTodayLogs();
            Alert.alert(
                action === 'check_in' ? '✅ Checked In' : '✅ Checked Out',
                `${action === 'check_in' ? 'Check-in' : 'Check-out'} recorded at ${geo.nearestGeofence.name}`
            );
        } else {
            Alert.alert('Cannot Proceed', result.error ?? 'Unknown error');
        }
    };

    const canCheckIn = geo.isInsideGeofence && geo.isWithinTimeWindow && !geo.isCheckedIn;
    const canCheckOut = geo.isInsideGeofence && geo.isCheckedIn;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
                <RefreshControl
                    refreshing={geo.loading}
                    onRefresh={geo.refreshLocation}
                    tintColor={colors.primary}
                />
            }
        >
            {/* Header greeting */}
            <View style={styles.header}>
                <Text style={styles.greeting}>Attendance</Text>
                <Text style={styles.date}>
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                    })}
                </Text>
            </View>

            {/* Loading state */}
            {geo.loading && !geo.nearestGeofence && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Getting your location…</Text>
                </View>
            )}

            {/* Error state */}
            {geo.error && (
                <View style={styles.errorCard}>
                    <Text style={styles.errorText}>⚠️ {geo.error}</Text>
                    <TouchableOpacity onPress={geo.refreshLocation}>
                        <Text style={styles.retryText}>Tap to retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Today's attendance card */}
            <AttendanceStatusCard
                todayLogs={geo.todayLogs}
                isCheckedIn={geo.isCheckedIn}
            />

            {/* Geofence card */}
            <GeofenceCard
                geofence={geo.nearestGeofence}
                distanceMeters={geo.distanceMeters}
                isInside={geo.isInsideGeofence}
                isWithinTimeWindow={geo.isWithinTimeWindow}
                accuracy={geo.accuracy}
            />

            {/* Action buttons */}
            <View style={styles.actionSection}>
                {!geo.isCheckedIn ? (
                    <TouchableOpacity
                        style={[
                            styles.actionButton,
                            canCheckIn ? styles.checkInButton : styles.disabledButton,
                        ]}
                        onPress={() => handleAttendanceAction('check_in')}
                        disabled={!canCheckIn || actionLoading}
                        activeOpacity={0.8}
                    >
                        {actionLoading ? (
                            <ActivityIndicator color={colors.white} />
                        ) : (
                            <>
                                <Text style={styles.actionIcon}>📍</Text>
                                <Text
                                    style={[
                                        styles.actionText,
                                        !canCheckIn && styles.disabledText,
                                    ]}
                                >
                                    Check In
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[
                            styles.actionButton,
                            canCheckOut ? styles.checkOutButton : styles.disabledButton,
                        ]}
                        onPress={() => handleAttendanceAction('check_out')}
                        disabled={!canCheckOut || actionLoading}
                        activeOpacity={0.8}
                    >
                        {actionLoading ? (
                            <ActivityIndicator color={colors.white} />
                        ) : (
                            <>
                                <Text style={styles.actionIcon}>🚪</Text>
                                <Text
                                    style={[
                                        styles.actionText,
                                        !canCheckOut && styles.disabledText,
                                    ]}
                                >
                                    Check Out
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {/* Reason for disabled */}
                {!canCheckIn && !geo.isCheckedIn && (
                    <Text style={styles.disabledReason}>
                        {!geo.isInsideGeofence
                            ? `Move within ${geo.nearestGeofence?.radiusMeters ?? '—'}m of ${geo.nearestGeofence?.name ?? 'a zone'} to check in`
                            : !geo.isWithinTimeWindow
                                ? `Check-in available during ${geo.nearestGeofence?.allowedWindow.start} – ${geo.nearestGeofence?.allowedWindow.end}`
                                : 'Already checked in today'}
                    </Text>
                )}
            </View>

            {/* Refresh hint */}
            <Text style={styles.refreshHint}>Pull down to refresh location</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    contentContainer: {
        paddingBottom: 32,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    greeting: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    date: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 4,
    },
    loadingContainer: {
        alignItems: 'center',
        paddingVertical: 40,
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    errorCard: {
        backgroundColor: colors.danger + '15',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.danger + '30',
        alignItems: 'center',
        gap: 8,
    },
    errorText: {
        fontSize: 14,
        color: colors.danger,
        textAlign: 'center',
    },
    retryText: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '600',
    },
    actionSection: {
        paddingHorizontal: 16,
        paddingTop: 4,
        alignItems: 'center',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        paddingVertical: 18,
        width: '100%',
        gap: 10,
    },
    checkInButton: {
        backgroundColor: colors.success,
        shadowColor: colors.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    checkOutButton: {
        backgroundColor: colors.danger,
        shadowColor: colors.danger,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    disabledButton: {
        backgroundColor: colors.surfaceLight,
    },
    actionIcon: {
        fontSize: 20,
    },
    actionText: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.white,
    },
    disabledText: {
        color: colors.textMuted,
    },
    disabledReason: {
        fontSize: 12,
        color: colors.textMuted,
        textAlign: 'center',
        marginTop: 10,
        paddingHorizontal: 20,
        lineHeight: 16,
    },
    refreshHint: {
        fontSize: 11,
        color: colors.textMuted,
        textAlign: 'center',
        marginTop: 16,
    },
});
