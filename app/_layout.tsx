import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/theme';

export default function RootLayout() {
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
        <Stack.Screen
          name="crop/[id]"
          options={{
            title: 'Crop Details',
            presentation: 'card',
          }}
        />
        <Stack.Screen
          name="sop/[id]"
          options={{
            title: 'Procedure',
            presentation: 'card',
          }}
        />
      </Stack>
    </>
  );
}
