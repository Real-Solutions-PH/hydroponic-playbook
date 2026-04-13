import '../global.css';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { STORAGE_MODE } from '../config/env';

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(STORAGE_MODE !== 'sqlite');

  useEffect(() => {
    if (STORAGE_MODE === 'sqlite') {
      import('../services/db')
        .then(({ initDatabase }) => initDatabase())
        .then(() => setDbReady(true))
        .catch((e) => {
          // TODO: integrate with error reporting layer
          console.error('DB init failed:', e);
          setDbReady(true);
        });
    }
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="crop/[id]" options={{ title: 'Crop Details', presentation: 'card' }} />
        <Stack.Screen name="sop/[id]" options={{ title: 'Procedure', presentation: 'card' }} />
        <Stack.Screen name="setup/new" options={{ title: 'New Setup', presentation: 'modal' }} />
        <Stack.Screen name="setup/edit" options={{ title: 'Edit Setup', presentation: 'modal' }} />
        <Stack.Screen name="setup/[id]" options={{ title: 'Setup Details', presentation: 'card' }} />
        <Stack.Screen name="procedures" options={{ title: 'SOPs', presentation: 'card' }} />
        <Stack.Screen name="troubleshoot" options={{ title: 'Troubleshooting', presentation: 'card' }} />
        <Stack.Screen name="reference" options={{ title: 'Quick Reference', presentation: 'card' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications', presentation: 'card' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile', presentation: 'card' }} />
        <Stack.Screen name="seed/new" options={{ title: 'New Seed Batch', presentation: 'modal' }} />
        <Stack.Screen name="seed/[id]" options={{ title: 'Seed Batch', presentation: 'card' }} />
      </Stack>
    </>
  );
}
