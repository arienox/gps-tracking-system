import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import PermissionExplainerScreen from '../modules/permissions/screens/PermissionExplainerScreen';
import { usePermissionContext } from '../modules/permissions/context/PermissionContext';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { foregroundGranted, checked } = usePermissionContext();

    if (!checked) return null;

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                }}
            >
                {!foregroundGranted ? (
                    <Stack.Screen
                        name="PermissionExplainer"
                        component={PermissionExplainerScreen}
                    />
                ) : (
                    <Stack.Screen name="MainTabs" component={TabNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
