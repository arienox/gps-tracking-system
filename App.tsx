import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { PermissionProvider } from './src/modules/permissions/context/PermissionContext';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PermissionProvider>
        <AppNavigator />
      </PermissionProvider>
    </GestureHandlerRootView>
  );
}
