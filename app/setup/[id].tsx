import { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useSetup, useSetupMutations } from '../../hooks/useSetups';
import { usePlantBatchesBySetup } from '../../hooks/usePlantBatches';
import type { SetupType, GrowthStage } from '../../types/data';

const SETUP_COLORS: Record<SetupType, string> = {
  NFT: Colors.nft, DFT: Colors.info, 'Dutch Bucket': Colors.dutchBucket,
  Kratky: '#CE93D8', Aeroponics: '#80DEEA', Wick: '#A5D6A7',
};

const STAGE_COLORS: Record<GrowthStage, string> = {
  germination: '#CE93D8', seedling: Colors.info, vegetative: Colors.nft,
  flowering: Colors.warning, fruiting: Colors.dutchBucket, 'harvest-ready': Colors.success,
};

export default function SetupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { setup, loading, refetch } = useSetup(id);
  const { batches } = usePlantBatchesBySetup(id);
  const { archiveSetup } = useSetupMutations();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleArchive = () => {
    Alert.alert(
      'Archive Setup',
      'Are you sure you want to archive this setup? It will be moved to the archived lists.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Archive', 
          style: 'destructive',
          onPress: async () => {
             try {
               await archiveSetup(id);
               router.back();
             } catch (e) {
               Alert.alert('Error', 'Failed to archive setup.');
             }
          }
        }
      ]
    );
  };

  if (loading || !setup) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{loading ? 'Loading...' : 'Setup not found'}</Text>
        </View>
      </GradientBackground>
    );
  }

  const typeColor = SETUP_COLORS[setup.type] ?? Colors.primary;
  const utilization = setup.capacity > 0 ? Math.round((setup.activePlants / setup.capacity) * 100) : 0;
  const activeBatches = batches.filter((b) => b.status === 'active');

  return (
    <GradientBackground>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <View style={styles.headerActions}>
            <View style={styles.headerInfo}>
              <View style={[styles.typeBadge, { backgroundColor: typeColor + '26' }]}>
                <Text style={[styles.typeBadgeText, { color: typeColor }]}>{setup.type}</Text>
              </View>
              {setup.status === 'archived' && (
                <View style={[styles.typeBadge, { backgroundColor: Colors.errorLight }]}>
                  <Text style={[styles.typeBadgeText, { color: Colors.error }]}>Archived</Text>
                </View>
              )}
            </View>
            <View style={styles.actionButtonsRow}>
              <Pressable onPress={() => router.push({ pathname: '/setup/edit', params: { id } })} style={styles.actionBtn}>
                <Ionicons name="pencil" size={20} color={Colors.text} />
              </Pressable>
              {setup.status === 'active' && (
                <Pressable onPress={handleArchive} style={styles.actionBtn}>
                  <Ionicons name="archive" size={20} color={Colors.error} />
                </Pressable>
              )}
            </View>
          </View>
        </View>

        <View style={styles.titleSection}>
          <Text style={styles.title}>{setup.name}</Text>
          <Text style={styles.location}>
            <Ionicons name="location-outline" size={14} color={Colors.textMuted} /> {setup.location}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{setup.activePlants}</Text>
            <Text style={styles.statLabel}>Active Plants</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{setup.capacity}</Text>
            <Text style={styles.statLabel}>Total Capacity</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: typeColor }]}>{utilization}%</Text>
            <Text style={styles.statLabel}>Utilization</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeBatches.length}</Text>
            <Text style={styles.statLabel}>Batches</Text>
          </View>
        </View>

        {/* Details Card */}
        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>Setup Details</Text>
          <View style={styles.detailRow}>
            <Ionicons name="water-outline" size={16} color={Colors.info} />
            <Text style={styles.detailLabel}>Water Volume</Text>
            <Text style={styles.detailValue}>{setup.waterVolume}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color={Colors.primaryLight} />
            <Text style={styles.detailLabel}>Start Date</Text>
            <Text style={styles.detailValue}>
              {new Date(setup.startDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </View>
          {setup.notes ? (
            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{setup.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Plant Batches */}
        <View style={styles.batchSection}>
          <Text style={styles.sectionTitle}>Plant Batches ({activeBatches.length})</Text>
          {activeBatches.length === 0 ? (
            <Text style={styles.emptyText}>No active plant batches in this setup</Text>
          ) : (
            activeBatches.map((batch) => {
              const stageColor = STAGE_COLORS[batch.growthStage] ?? Colors.textMuted;
              return (
                <View key={batch.id} style={styles.batchCard}>
                  <View style={styles.batchHeader}>
                    <Text style={styles.batchCrop}>{batch.cropName}</Text>
                    <View style={[styles.stageBadge, { backgroundColor: stageColor + '26' }]}>
                      <Text style={[styles.stageBadgeText, { color: stageColor }]}>{batch.growthStage}</Text>
                    </View>
                  </View>
                  <View style={styles.batchStats}>
                    <Text style={styles.batchStat}>{batch.quantity} plants</Text>
                    <Text style={styles.batchDot}>·</Text>
                    <Text style={styles.batchStat}>{batch.daysToHarvest}d to harvest</Text>
                  </View>
                  {batch.notes ? <Text style={styles.batchNotes}>{batch.notes}</Text> : null}
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: Spacing.jumbo }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },
  scrollView: { flex: 1 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  backBtn: { padding: Spacing.xxs },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  headerInfo: { flexDirection: 'row', gap: Spacing.xs },
  typeBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full },
  typeBadgeText: { fontSize: FontSize.sm, fontWeight: '600' },
  actionButtonsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  actionBtn: { padding: Spacing.xs, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: BorderRadius.full },

  titleSection: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  location: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.xxs },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, gap: Spacing.sm },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: 'rgba(255, 255, 255, 0.06)', padding: Spacing.md,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', alignItems: 'center',
  },
  statValue: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  detailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', margin: Spacing.md, padding: Spacing.md,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255, 255, 255, 0.08)' },
  detailLabel: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary },
  detailValue: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  notesSection: { marginTop: Spacing.sm },
  notesLabel: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textMuted, marginBottom: Spacing.xxs },
  notesText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  batchSection: { paddingHorizontal: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.sm },
  batchCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', padding: Spacing.md, borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  batchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  batchCrop: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  stageBadge: { paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.full },
  stageBadgeText: { fontSize: FontSize.xs, fontWeight: '600' },
  batchStats: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.xxs },
  batchStat: { fontSize: FontSize.sm, color: Colors.textSecondary },
  batchDot: { color: Colors.textMuted },
  batchNotes: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xs, fontStyle: 'italic' },
});
