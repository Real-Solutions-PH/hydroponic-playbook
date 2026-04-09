import { useState, useMemo, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useSetups } from '../../hooks/useSetups';
import type { Setup, SetupType } from '../../types/data';

const SETUP_ICONS: Record<SetupType, string> = {
  NFT: 'water',
  DFT: 'layers',
  'Dutch Bucket': 'nutrition',
  Kratky: 'flask',
  Aeroponics: 'cloud',
  Wick: 'git-merge',
};

const SETUP_COLORS: Record<SetupType, string> = {
  NFT: Colors.nft,
  DFT: Colors.info,
  'Dutch Bucket': Colors.dutchBucket,
  Kratky: '#CE93D8',
  Aeroponics: '#80DEEA',
  Wick: '#A5D6A7',
};

const FILTERS = ['All', 'Active', 'Archived'] as const;

function SetupCard({ setup, onPress }: { setup: Setup; onPress: () => void }) {
  const typeColor = SETUP_COLORS[setup.type] ?? Colors.primary;
  const typeIcon = SETUP_ICONS[setup.type] ?? 'cube';
  const utilization = setup.capacity > 0 ? Math.round((setup.activePlants / setup.capacity) * 100) : 0;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.cardHeader}>
        <View style={[styles.typeIcon, { backgroundColor: typeColor + '26' }]}>
          <Ionicons name={typeIcon as any} size={22} color={typeColor} />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={styles.cardTitle}>{setup.name}</Text>
          <View style={styles.typeRow}>
            <View style={[styles.typeBadge, { backgroundColor: typeColor + '26' }]}>
              <Text style={[styles.typeBadgeText, { color: typeColor }]}>{setup.type}</Text>
            </View>
            {setup.status === 'archived' && (
              <View style={[styles.typeBadge, { backgroundColor: Colors.errorLight }]}>
                <Text style={[styles.typeBadgeText, { color: Colors.error }]}>Archived</Text>
              </View>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </View>

      <View style={styles.cardStats}>
        <View style={styles.cardStatItem}>
          <Ionicons name="leaf-outline" size={14} color={Colors.primaryLight} />
          <Text style={styles.cardStatText}>{setup.activePlants}/{setup.capacity} slots</Text>
        </View>
        <View style={styles.cardStatItem}>
          <Ionicons name="location-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.cardStatText}>{setup.location}</Text>
        </View>
        <View style={styles.cardStatItem}>
          <Ionicons name="water-outline" size={14} color={Colors.info} />
          <Text style={styles.cardStatText}>{setup.waterVolume}</Text>
        </View>
      </View>

      {setup.status === 'active' && (
        <View style={styles.utilizationBar}>
          <View style={styles.utilizationHeader}>
            <Text style={styles.utilizationLabel}>Utilization</Text>
            <Text style={styles.utilizationPercent}>{utilization}%</Text>
          </View>
          <View style={styles.utilizationTrack}>
            <View style={[styles.utilizationFill, { width: `${utilization}%`, backgroundColor: typeColor }]} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default function SetupsScreen() {
  const router = useRouter();
  const { setups, loading, refetch } = useSetups();
  const [filter, setFilter] = useState<string>('All');

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const filtered = useMemo(() => {
    if (filter === 'Active') return setups.filter((s) => s.status === 'active');
    if (filter === 'Archived') return setups.filter((s) => s.status === 'archived');
    return setups;
  }, [setups, filter]);

  if (loading && setups.length === 0) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading setups...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.screenHeader}>
        <View>
          <Text style={styles.screenTitle}>My Setups</Text>
          <Text style={styles.screenSubtitle}>{setups.filter(s => s.status === 'active').length} active</Text>
        </View>
        <Pressable onPress={() => router.push('/setup/new')} style={styles.addButton}>
          <Ionicons name="add" size={24} color={Colors.text} />
        </Pressable>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterChip, filter === f && styles.filterActive]}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SetupCard setup={item} onPress={() => router.push(`/setup/${item.id}`)} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No setups found</Text>}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },

  screenHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  screenTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  screenSubtitle: { fontSize: FontSize.sm, color: Colors.textMuted },
  addButton: { padding: Spacing.xs, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: BorderRadius.full },

  filters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.sm, fontWeight: '500', color: Colors.textSecondary },
  filterTextActive: { color: '#fff', fontWeight: '600' },

  list: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxxl },

  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },

  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  typeIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  cardHeaderInfo: { flex: 1 },
  cardTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  typeRow: { flexDirection: 'row', gap: Spacing.xs, marginTop: 2 },
  typeBadge: { paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.full },
  typeBadgeText: { fontSize: FontSize.xs, fontWeight: '600' },

  cardStats: { gap: Spacing.xs, marginBottom: Spacing.sm },
  cardStatItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  cardStatText: { fontSize: FontSize.sm, color: Colors.textSecondary },

  utilizationBar: { paddingTop: Spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255, 255, 255, 0.08)' },
  utilizationHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xxs },
  utilizationLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  utilizationPercent: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textSecondary },
  utilizationTrack: { height: 4, backgroundColor: Colors.surfaceVariant, borderRadius: 2, overflow: 'hidden' },
  utilizationFill: { height: '100%', borderRadius: 2 },

  empty: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xxxl },
});
