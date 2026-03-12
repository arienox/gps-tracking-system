import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    RefreshControl,
} from 'react-native';
import { colors } from '../../../theme/colors';
import {
    getAttendanceHistory,
    seedMockHistory,
    AttendanceLog,
} from '../api/attendanceApi';

interface DayGroup {
    date: string;
    dateLabel: string;
    logs: AttendanceLog[];
}

export default function AttendanceHistoryScreen() {
    const [groups, setGroups] = useState<DayGroup[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadHistory = () => {
        seedMockHistory(); // Ensure we have some data
        const history = getAttendanceHistory();

        // Group by date
        const map = new Map<string, AttendanceLog[]>();
        for (const log of history) {
            const dateKey = new Date(log.capturedAt).toDateString();
            if (!map.has(dateKey)) map.set(dateKey, []);
            map.get(dateKey)!.push(log);
        }

        const sorted: DayGroup[] = Array.from(map.entries())
            .map(([dateStr, logs]) => {
                const d = new Date(dateStr);
                const isToday = d.toDateString() === new Date().toDateString();
                const isYesterday =
                    d.toDateString() ===
                    new Date(Date.now() - 86400000).toDateString();

                return {
                    date: dateStr,
                    dateLabel: isToday
                        ? 'Today'
                        : isYesterday
                            ? 'Yesterday'
                            : d.toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                            }),
                    logs: logs.sort(
                        (a, b) =>
                            new Date(a.capturedAt).getTime() -
                            new Date(b.capturedAt).getTime()
                    ),
                };
            })
            .sort(
                (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
            );

        setGroups(sorted);
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        loadHistory();
        setRefreshing(false);
    };

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });

    const renderDayGroup = ({ item }: { item: DayGroup }) => {
        const checkIn = item.logs.find((l) => l.action === 'check_in');
        const checkOut = item.logs.find((l) => l.action === 'check_out');

        let duration = '—';
        if (checkIn && checkOut) {
            const diff =
                new Date(checkOut.capturedAt).getTime() -
                new Date(checkIn.capturedAt).getTime();
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            duration = `${hours}h ${mins}m`;
        }

        return (
            <View style={styles.dayCard}>
                {/* Date header */}
                <View style={styles.dayHeader}>
                    <Text style={styles.dayLabel}>{item.dateLabel}</Text>
                    <Text style={styles.dayDuration}>{duration}</Text>
                </View>

                {/* Timeline */}
                <View style={styles.timeline}>
                    {item.logs.map((log, idx) => (
                        <View key={log.id} style={styles.timelineItem}>
                            <View style={styles.timelineDotColumn}>
                                <View
                                    style={[
                                        styles.timelineDot,
                                        {
                                            backgroundColor:
                                                log.action === 'check_in'
                                                    ? colors.success
                                                    : colors.danger,
                                        },
                                    ]}
                                />
                                {idx < item.logs.length - 1 && (
                                    <View style={styles.timelineLine} />
                                )}
                            </View>
                            <View style={styles.timelineContent}>
                                <View style={styles.timelineHeader}>
                                    <Text style={styles.timelineAction}>
                                        {log.action === 'check_in' ? 'Check In' : 'Check Out'}
                                    </Text>
                                    <Text style={styles.timelineTime}>
                                        {formatTime(log.capturedAt)}
                                    </Text>
                                </View>
                                <Text style={styles.timelineLocation}>
                                    {log.geofenceName}
                                </Text>
                                <Text style={styles.timelineMeta}>
                                    {log.distanceFromCenter.toFixed(0)}m from center ·
                                    ±{log.accuracy?.toFixed(0) ?? '—'}m accuracy
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={groups}
                keyExtractor={(item) => item.date}
                renderItem={renderDayGroup}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={colors.primary}
                    />
                }
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>History</Text>
                        <Text style={styles.headerSubtitle}>
                            {groups.length} day{groups.length !== 1 ? 's' : ''} recorded
                        </Text>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyText}>No attendance records yet</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        paddingBottom: 32,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 4,
    },
    dayCard: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    dayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    dayLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    dayDuration: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.success,
        fontVariant: ['tabular-nums'],
    },
    timeline: {
        gap: 0,
    },
    timelineItem: {
        flexDirection: 'row',
        gap: 12,
    },
    timelineDotColumn: {
        alignItems: 'center',
        width: 16,
    },
    timelineDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginTop: 4,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: colors.border,
        marginVertical: 4,
    },
    timelineContent: {
        flex: 1,
        paddingBottom: 16,
    },
    timelineHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    timelineAction: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    timelineTime: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
    timelineLocation: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
    },
    timelineMeta: {
        fontSize: 11,
        color: colors.textMuted,
        marginTop: 2,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        gap: 12,
    },
    emptyIcon: {
        fontSize: 40,
    },
    emptyText: {
        fontSize: 15,
        color: colors.textMuted,
    },
});
