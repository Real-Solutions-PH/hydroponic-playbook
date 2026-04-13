import { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useSeedBatches } from '../../hooks/useSeedBatches';
import type { SeedBatch, SeedBatchStatus } from '../../types/data';

const STATUS_COLORS: Record<SeedBatchStatus, string> = {
  germinating: Colors.success,
  transplanted: Colors.info,
  failed: Colors.error,
};

const STATUS_LABELS: Record<SeedBatchStatus, string> = {
  germinating: 'Germinating',
  transplanted: 'Transplanted',
  failed: 'Failed',
};

const FILTERS: ('all' | SeedBatchStatus)[] = ['all', 'germinating', 'transplanted', 'failed'];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDaysActive(seedingDate: string): number {
  const diff = Date.now() - new Date(seedingDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function getTotalDays(seedingDate: string, expectedHarvestDate: string): number {
  const diff = new Date(expectedHarvestDate).getTime() - new Date(seedingDate).getTime();
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function SeedBatchCard({ batch }: { batch: SeedBatch }) {
  const statusColor = STATUS_COLORS[batch.status];
  const daysActive = getDaysActive(batch.seedingDate);
  const totalDays = getTotalDays(batch.seedingDate, batch.expectedHarvestDate);
  const progress = Math.min(1, daysActive / totalDays);
  const daysLeft = Math.max(0, totalDays - daysActive);

  return (
    <Pressable style={styles.card} onPress={() => router.push(`/seed/${batch.id}`)}>
      <View style={styles.cardHeader}>
        <View style={[styles.seedIcon, { backgroundColor: statusColor + '26' }]}>
          <Ionicons name="nutrition" size={20} color={statusColor} />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={styles.cardTitle}>{batch.cropName}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '26' }]}>
            <Text style={[styles.statusBadgeText, { color: statusColor }]}>{STATUS_LABELS[batch.status]}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Qty</Text>
          <Text style={styles.statValue}>{batch.quantity}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Sowed</Text>
          <Text style={styles.statValue}>{formatDate(batch.seedingDate)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Harvest Est.</Text>
          <Text style={styles.statValue}>{formatDate(batch.expectedHarvestDate)}</Text>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: statusColor }]} />
        </View>
        <Text style={styles.progressLabel}>
          {batch.status === 'germinating'
            ? daysLeft > 0 ? `${daysLeft}d to harvest` : 'Harvest ready'
            : STATUS_LABELS[batch.status]}
        </Text>
      </View>

      {batch.notes ? <Text style={styles.notes} numberOfLines={1}>{batch.notes}</Text> : null}
    </Pressable>
  );
}

export default function SeedsScreen() {
  const { batches, activeBatches, loading } = useSeedBatches();
  const [statusFilter, setStatusFilter] = useState<'all' | SeedBatchStatus>('all');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return batches;
    return batches.filter((b) => b.status === statusFilter);
  }, [batches, statusFilter]);

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading seed batches...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.screenHeader}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Seeds</Text>
            <Text style={styles.screenSubtitle}>
              {batches.length} batch{batches.length !== 1 ? 'es' : ''} · {activeBatches.length} germinating
            </Text>
          </View>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/seed/new')}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setStatusFilter(f)}
            style={[styles.filterChip, statusFilter === f && styles.filterActive]}
          >
            <Text style={[styles.filterText, statusFilter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : STATUS_LABELS[f]}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SeedBatchCard batch={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="nutrition-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No seed batches yet</Text>
            <Text style={styles.emptyText}>Tap the + button to log your first seed sowing</Text>
          </View>
        }
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },

  screenHeader: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  screenTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  screenSubtitle: { fontSize: FontSize.sm, color: Colors.textMuted },
  addButton: {
    width: 40, height: 40, borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },

  filters: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs, gap: Spacing.xs, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderWidth: 1, borderColor: Colors.border,
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.xs, fontWeight: '500', color: Colors.textSecondary },
  filterTextActive: { color: '#fff', fontWeight: '600' },

  list: { padding: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },

  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  seedIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  cardHeaderInfo: { flex: 1 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  statusBadge: { paddingHorizontal: Spacing.xs, paddingVertical: 1, borderRadius: BorderRadius.full, alignSelf: 'flex-start', marginTop: 2 },
  statusBadgeText: { fontSize: FontSize.xs, fontWeight: '600' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  statItem: {},
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  statValue: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },

  progressRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  progressBar: { flex: 1, height: 4, backgroundColor: Colors.surfaceVariant, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressLabel: { fontSize: FontSize.xs, color: Colors.textMuted, minWidth: 90, textAlign: 'right' },

  notes: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic', marginTop: Spacing.xxs },

  emptyContainer: { alignItems: 'center', paddingTop: Spacing.xxxl, gap: Spacing.sm },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.textSecondary },
  emptyText: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },
});
