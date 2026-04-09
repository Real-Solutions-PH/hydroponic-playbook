import React from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const grainSource = require('../assets/grain.png');

export function GradientBackground({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      {/* Base gradient: deep dark green with subtle variation */}
      <LinearGradient
        colors={['#071A10', '#0D2818', '#1A3C28', '#0F2E1C', '#071A10']}
        locations={[0, 0.25, 0.5, 0.75, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Soft glow from top center */}
      <LinearGradient
        colors={['rgba(38, 77, 56, 0.5)', 'rgba(26, 60, 40, 0.2)', 'transparent']}
        locations={[0, 0.4, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Grain texture overlay */}
      <View style={styles.grainWrap} pointerEvents="none">
        <Image
          source={grainSource}
          style={styles.grain}
          resizeMode="repeat"
        />
      </View>
      <View style={[styles.content, { paddingTop: insets.top + 12 }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  grainWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  grain: {
    width: '100%' as any,
    height: '100%' as any,
    opacity: 0.4,
  },
  content: {
    flex: 1,
  },
});
