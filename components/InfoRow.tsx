import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '../constants/theme';

interface InfoRowProps {
  label: string;
  value: string;
  icon?: string;
}

export function InfoRow({ label, value, icon }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{icon ? `${icon}  ${label}` : label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

interface InfoGridItem {
  label: string;
  value: string;
}

interface InfoGridProps {
  items: InfoGridItem[];
}

export function InfoGrid({ items }: InfoGridProps) {
  return (
    <View style={styles.grid}>
      {items.map((item, i) => (
        <View key={i} style={styles.gridItem}>
          <Text style={styles.gridLabel}>{item.label}</Text>
          <Text style={styles.gridValue}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  value: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'right',
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xxs,
  },
  gridItem: {
    width: '50%',
    paddingHorizontal: Spacing.xxs,
    paddingVertical: Spacing.xs,
  },
  gridLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xxs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  gridValue: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
  },
});
