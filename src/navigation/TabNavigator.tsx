import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import LiveTrackingScreen from '../modules/tracking/screens/LiveTrackingScreen';
import AttendanceHomeScreen from '../modules/attendance/screens/AttendanceHomeScreen';
import AttendanceHistoryScreen from '../modules/attendance/screens/AttendanceHistoryScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
    const icons: Record<string, string> = {
        Tracking: '📍',
        Attendance: '✅',
        History: '📋',
    };
    return (
        <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>
            {icons[label] || '📌'}
        </Text>
    );
}

export default function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerStyle: {
                    backgroundColor: colors.surface,
                    shadowColor: 'transparent',
                    elevation: 0,
                },
                headerTintColor: colors.textPrimary,
                headerTitleStyle: { fontWeight: '600' },
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: 0.5,
                    paddingBottom: 4,
                    height: 56,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarIcon: ({ focused }) => (
                    <TabIcon label={route.name} focused={focused} />
                ),
            })}
        >
            <Tab.Screen
                name="Tracking"
                component={LiveTrackingScreen}
                options={{ title: 'Live Tracking' }}
            />
            <Tab.Screen
                name="Attendance"
                component={AttendanceHomeScreen}
                options={{ title: 'Attendance' }}
            />
            <Tab.Screen
                name="History"
                component={AttendanceHistoryScreen}
                options={{ title: 'History' }}
            />
        </Tab.Navigator>
    );
}
