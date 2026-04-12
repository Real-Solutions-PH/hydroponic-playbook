import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { STORAGE_MODE } from '../config/env';
import { initDatabase } from '../services/db';

export default function RootLayout() {
  useEffect(() => {
    if (STORAGE_MODE === 'sqlite') {
      initDatabase().catch(console.error);
    }
  }, []);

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
      </Stack>
    </>
  );
}
