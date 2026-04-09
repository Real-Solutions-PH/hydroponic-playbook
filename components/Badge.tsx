import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, BorderRadius, Spacing } from '../constants/theme';

interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  small?: boolean;
}

export function Badge({ label, color = Colors.primaryLight, bgColor, small = false }: BadgeProps) {
  const bg = bgColor || (color + '26');
  return (
    <View style={[styles.badge, { backgroundColor: bg }, small && styles.small]}>
      <Text style={[styles.text, { color }, small && styles.smallText]}>{label}</Text>
    </View>
  );
}

interface SystemBadgeProps {
  system: string;
}

export function SystemBadge({ system }: SystemBadgeProps) {
  const config: Record<string, { color: string; bg: string; label: string }> = {
    NFT: { color: Colors.nft, bg: Colors.nftLight, label: 'NFT' },
    'Dutch Bucket': { color: Colors.dutchBucket, bg: Colors.dutchBucketLight, label: 'Dutch Bucket' },
    Both: { color: Colors.both, bg: Colors.bothLight, label: 'Both' },
  };
  const c = config[system] || config.Both;
  return <Badge label={c.label} color={c.color} bgColor={c.bg} small />;
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  small: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
  },
  text: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  smallText: {
    fontSize: FontSize.xs,
  },
});
