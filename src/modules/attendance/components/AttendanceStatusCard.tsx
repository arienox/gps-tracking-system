import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { AttendanceLog } from '../api/attendanceApi';

interface Props {
    todayLogs: AttendanceLog[];
    isCheckedIn: boolean;
}

export function AttendanceStatusCard({ todayLogs, isCheckedIn }: Props) {
    const checkIn = todayLogs.find((l) => l.action === 'check_in');
    const checkOut = todayLogs.find((l) => l.action === 'check_out');

    const formatTime = (iso: string) => {
        return new Date(iso).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = () => {
        if (checkOut) return colors.success;
        if (checkIn) return colors.info;
        return colors.textMuted;
    };

    const getStatusText = () => {
        if (checkOut) return 'Day Complete';
        if (checkIn) return 'Checked In';
        return 'Not Checked In';
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>TODAY'S ATTENDANCE</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                    <Text style={[styles.statusText, { color: getStatusColor() }]}>
                        {getStatusText()}
                    </Text>
                </View>
            </View>

            <View style={styles.timeRow}>
                <View style={styles.timeBlock}>
                    <Text style={styles.timeLabel}>CHECK IN</Text>
                    <Text style={styles.timeValue}>
                        {checkIn ? formatTime(checkIn.capturedAt) : '—'}
                    </Text>
                    {checkIn && (
                        <Text style={styles.timeLocation}>{checkIn.geofenceName}</Text>
                    )}
                </View>

                <View style={styles.timeDivider}>
                    <View style={styles.timeLine} />
                    <Text style={styles.timeArrow}>→</Text>
                    <View style={styles.timeLine} />
                </View>

                <View style={styles.timeBlock}>
                    <Text style={styles.timeLabel}>CHECK OUT</Text>
                    <Text style={styles.timeValue}>
                        {checkOut ? formatTime(checkOut.capturedAt) : '—'}
                    </Text>
                    {checkOut && (
                        <Text style={styles.timeLocation}>{checkOut.geofenceName}</Text>
                    )}
                </View>
            </View>

            {checkIn && checkOut && (
                <View style={styles.durationRow}>
                    <Text style={styles.durationLabel}>Duration</Text>
                    <Text style={styles.durationValue}>
                        {calculateDuration(checkIn.capturedAt, checkOut.capturedAt)}
                    </Text>
                </View>
            )}
        </View>
    );
}

function calculateDuration(start: string, end: string): string {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.8,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        gap: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeBlock: {
        flex: 1,
        alignItems: 'center',
    },
    timeLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.textMuted,
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    timeValue: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
    timeLocation: {
        fontSize: 11,
        color: colors.textSecondary,
        marginTop: 2,
    },
    timeDivider: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 50,
        gap: 4,
    },
    timeLine: {
        flex: 1,
        height: 1,
        backgroundColor: colors.border,
    },
    timeArrow: {
        fontSize: 14,
        color: colors.textMuted,
    },
    durationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 14,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    durationLabel: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    durationValue: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.success,
    },
});
