import { View, StyleSheet, Pressable, Platform, type ViewStyle, type StyleProp } from 'react-native';
import type { ReactNode } from 'react';
import { BlurView } from 'expo-blur';
import { Colors, BorderRadius, Spacing } from '../constants/theme';

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'default' | 'outlined';
}

function CardInner({ children, style, variant }: Omit<CardProps, 'onPress'>) {
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.card, styles.webGlass, variant === 'outlined' && styles.outlined, style]}>
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.cardOuter, variant === 'outlined' && styles.outlined, style]}>
      <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.glassOverlay} />
      <View style={styles.innerContent}>{children}</View>
    </View>
  );
}

export function Card({ children, style, onPress, variant = 'default' }: CardProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <CardInner style={style} variant={variant}>
          {children}
        </CardInner>
      </Pressable>
    );
  }

  return (
    <CardInner style={style} variant={variant}>
      {children}
    </CardInner>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  cardOuter: {
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  webGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  innerContent: {
    padding: Spacing.md,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
});
