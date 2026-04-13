import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useApi } from '../../hooks/useApi';
import { useSeedBatches, useSeedBatchMutations } from '../../hooks/useSeedBatches';
import { seedBatchesApi } from '../../services/api/seedBatches';
import { seedTasksApi } from '../../services/api/seedTasks';
import type { SeedBatch, SeedTask, SeedBatchStatus, TaskStatus } from '../../types/data';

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

const TASK_TYPE_COLORS: Record<string, string> = {
  'transplant': Colors.warning,
  'move-to-sunlight': '#FFF176',
  'harvest-ready': Colors.success,
};
const TASK_TYPE_LABELS: Record<string, string> = {
  'transplant': 'Transplant',
  'move-to-sunlight': 'Move to Sunlight',
  'harvest-ready': 'Harvest Ready',
};
const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  done: 'Done',
  skipped: 'Skipped',
  delayed: 'Delayed',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDaysActive(seedingDate: string): number {
  const diff = Date.now() - new Date(seedingDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function getDaysLeft(expectedHarvestDate: string): number {
  const diff = new Date(expectedHarvestDate).getTime() - Date.now();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function isOverdue(dueDate: string): boolean {
  return dueDate < new Date().toISOString().split('T')[0];
}

export default function SeedBatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { refetch: refetchBatches } = useSeedBatches();
  const { updateSeedBatchStatus, deleteSeedBatch } = useSeedBatchMutations(refetchBatches);

  const batchFetcher = useCallback(() => seedBatchesApi.getById(id), [id]);
  const { data: batch, loading: batchLoading, refetch: refetchBatch } = useApi<SeedBatch | undefined>(batchFetcher);

  const tasksFetcher = useCallback(() => seedTasksApi.getByBatch(id), [id]);
  const { data: tasks, loading: tasksLoading, refetch: refetchTasks } = useApi<SeedTask[]>(tasksFetcher);

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleTask = async (task: SeedTask) => {
    const next: TaskStatus = task.status === 'done' ? 'pending' : 'done';
    setTogglingId(task.id);
    try {
      await seedTasksApi.updateStatus(task.id, next);
      refetchTasks();
    } finally {
      setTogglingId(null);
    }
  };

  const handleStatusChange = (newStatus: SeedBatchStatus) => {
    const label = STATUS_LABELS[newStatus];
    Alert.alert(
      `Mark as ${label}?`,
      `This will update the batch status to "${label}".`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            await updateSeedBatchStatus(id, newStatus);
            refetchBatch();
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Seed Batch',
      'This will permanently delete this batch and all its scheduled tasks.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSeedBatch(id);
            router.back();
          },
        },
      ]
    );
  };

  if (batchLoading || tasksLoading) {
    return (
      <GradientBackground>
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      </GradientBackground>
    );
  }

  if (!batch) {
    return (
      <GradientBackground>
        <View style={styles.centered}>
          <Text style={styles.notFound}>Seed batch not found.</Text>
          <Pressable onPress={() => router.back()} style={styles.backBtnCentered}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </Pressable>
        </View>
      </GradientBackground>
    );
  }

  const daysActive = getDaysActive(batch.seedingDate);
  const daysLeft = getDaysLeft(batch.expectedHarvestDate);
  const statusColor = STATUS_COLORS[batch.status];
  const allTasks = tasks ?? [];

  return (
    <GradientBackground>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{batch.cropName}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={[styles.heroIcon, { backgroundColor: statusColor + '26' }]}>
              <Ionicons name="nutrition" size={28} color={statusColor} />
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>{batch.cropName}</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColor + '26' }]}>
                <Text style={[styles.statusBadgeText, { color: statusColor }]}>{STATUS_LABELS[batch.status]}</Text>
              </View>
            </View>
          </View>
          <View style={styles.seedingDateRow}>
            <Ionicons name="calendar-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.seedingDateText}>Sowed on {formatDate(batch.seedingDate)}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{batch.quantity}</Text>
            <Text style={styles.statLabel}>Seeds</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{daysActive}d</Text>
            <Text style={styles.statLabel}>Days Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, daysLeft === 0 && { color: Colors.success }]}>
              {daysLeft === 0 ? 'Ready!' : `${daysLeft}d`}
            </Text>
            <Text style={styles.statLabel}>To Harvest</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatDate(batch.expectedHarvestDate)}</Text>
            <Text style={styles.statLabel}>Est. Harvest</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Scheduled Milestones</Text>
          {allTasks.length === 0 ? (
            <Text style={styles.emptyText}>No milestones scheduled for this batch.</Text>
          ) : (
            allTasks.map((task) => {
              const taskColor = TASK_TYPE_COLORS[task.taskType] ?? Colors.textMuted;
              const overdue = isOverdue(task.dueDate) && task.status !== 'done';
              const isDone = task.status === 'done';
              return (
                <Pressable
                  key={task.id}
                  style={[styles.milestoneRow, overdue && styles.milestoneOverdue]}
                  onPress={() => handleToggleTask(task)}
                >
                  <View style={styles.milestoneCheck}>
                    {togglingId === task.id ? (
                      <ActivityIndicator size="small" color={Colors.primary} />
                    ) : (
                      <Ionicons
                        name={isDone ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={isDone ? Colors.success : Colors.textMuted}
                      />
                    )}
                  </View>
                  <View style={styles.milestoneContent}>
                    <Text style={[styles.milestoneTask, isDone && styles.milestoneTaskDone]} numberOfLines={2}>
                      {task.task}
                    </Text>
                    <View style={styles.milestoneMeta}>
                      <View style={[styles.taskTypeChip, { backgroundColor: taskColor + '26' }]}>
                        <Text style={[styles.taskTypeText, { color: taskColor }]}>
                          {TASK_TYPE_LABELS[task.taskType] ?? task.taskType}
                        </Text>
                      </View>
                      <Text style={[styles.milestoneDue, overdue && { color: Colors.error }]}>
                        {overdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}
                      </Text>
                      <Text style={styles.milestoneEst}>{task.estimatedMinutes}m</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {batch.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{batch.notes}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          {batch.status === 'germinating' && (
            <Pressable style={styles.actionBtn} onPress={() => handleStatusChange('transplanted')}>
              <Ionicons name="git-merge-outline" size={18} color={Colors.info} />
              <Text style={[styles.actionBtnText, { color: Colors.info }]}>Mark as Transplanted</Text>
            </Pressable>
          )}
          {batch.status !== 'failed' && (
            <Pressable style={styles.actionBtn} onPress={() => handleStatusChange('failed')}>
              <Ionicons name="close-circle-outline" size={18} color={Colors.warning} />
              <Text style={[styles.actionBtnText, { color: Colors.warning }]}>Mark as Failed</Text>
            </Pressable>
          )}
          <Pressable style={[styles.actionBtn, styles.deleteBtn]} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
            <Text style={[styles.actionBtnText, { color: Colors.error }]}>Delete Batch</Text>
          </Pressable>
        </View>

      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { color: Colors.textMuted, fontSize: FontSize.md, marginBottom: Spacing.md },
  backBtnCentered: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  backBtnText: { color: '#fff', fontWeight: '600' },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, flex: 1, textAlign: 'center' },

  content: { padding: Spacing.md, paddingBottom: Spacing.jumbo },

  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  heroIcon: { width: 52, height: 52, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  heroInfo: { flex: 1 },
  heroName: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.full, marginTop: 4 },
  statusBadgeText: { fontSize: FontSize.xs, fontWeight: '600' },
  seedingDateRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  seedingDateText: { fontSize: FontSize.xs, color: Colors.textMuted },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  statCard: {
    flex: 1, minWidth: '44%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: BorderRadius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  statValue: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  section: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textSecondary, marginBottom: Spacing.sm },

  milestoneRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  milestoneOverdue: { borderLeftWidth: 3, borderLeftColor: Colors.error, paddingLeft: Spacing.sm },
  milestoneCheck: { marginRight: Spacing.sm, paddingTop: 2, width: 24 },
  milestoneContent: { flex: 1 },
  milestoneTask: { fontSize: FontSize.sm, color: Colors.text, marginBottom: Spacing.xxs },
  milestoneTaskDone: { textDecorationLine: 'line-through', color: Colors.textMuted },
  milestoneMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.xs },
  taskTypeChip: { paddingHorizontal: Spacing.xs, paddingVertical: 1, borderRadius: BorderRadius.full },
  taskTypeText: { fontSize: FontSize.xs, fontWeight: '600' },
  milestoneDue: { fontSize: FontSize.xs, color: Colors.textMuted },
  milestoneEst: { fontSize: FontSize.xs, color: Colors.textDisabled },

  emptyText: { fontSize: FontSize.sm, color: Colors.textMuted, fontStyle: 'italic' },
  notesText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.sm,
    borderRadius: BorderRadius.md, backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing.sm,
  },
  actionBtnText: { fontSize: FontSize.sm, fontWeight: '600' },
  deleteBtn: { borderColor: Colors.errorLight },
});
