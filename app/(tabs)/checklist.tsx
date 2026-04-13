import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SystemBadge } from '../../components/Badge';
import { useDailyTasks } from '../../hooks/useDailyTasks';
import { useChecklist } from '../../hooks/useChecklist';
import { useSeedTasks } from '../../hooks/useSeedTasks';
import type { ChecklistItem, ChecklistData, DailyTask, SeedTask } from '../../types/data';

const CHECKLIST_SECTIONS: { key: keyof ChecklistData; title: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { key: 'daily', title: 'Daily (Every Morning)', icon: 'sunny', color: Colors.warning },
  { key: 'every2to3Days', title: 'Every 2-3 Days', icon: 'calendar', color: Colors.info },
  { key: 'weekly', title: 'Weekly', icon: 'calendar-outline', color: Colors.primary },
  { key: 'biweekly', title: 'Every 2 Weeks', icon: 'repeat', color: Colors.primaryLight },
  { key: 'monthly', title: 'Monthly', icon: 'analytics', color: Colors.dutchBucket },
];

type TabMode = 'setup-tasks' | 'maintenance' | 'seed-milestones';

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

function SeedTaskItem({ task, onToggle }: { task: SeedTask; onToggle: () => void }) {
  const isDone = task.status === 'done';
  const today = new Date().toISOString().split('T')[0];
  const overdue = task.dueDate < today && !isDone;
  const taskColor = TASK_TYPE_COLORS[task.taskType] ?? Colors.textMuted;
  const dueFormatted = new Date(task.dueDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });

  return (
    <Pressable onPress={onToggle} style={[styles.checkRow, overdue && styles.overdueRow]}>
      <Ionicons name={isDone ? 'checkbox' : 'square-outline'} size={22} color={isDone ? Colors.primaryLight : Colors.textMuted} style={styles.checkbox} />
      <View style={styles.checkContent}>
        <Text style={[styles.checkText, isDone && styles.checkedText]}>{task.task}</Text>
        <View style={styles.checkMeta}>
          <View style={[styles.categoryChip, { backgroundColor: taskColor + '26' }]}>
            <Text style={[styles.categoryChipText, { color: taskColor }]}>{TASK_TYPE_LABELS[task.taskType] ?? task.taskType}</Text>
          </View>
          <Text style={[styles.timeText, overdue && { color: Colors.error }]}>
            {overdue ? 'Overdue · ' : 'Due: '}{dueFormatted}
          </Text>
          <Text style={styles.timeText}>{task.estimatedMinutes}m</Text>
        </View>
      </View>
    </Pressable>
  );
}

function CheckItem({ item, checked, onToggle }: { item: ChecklistItem; checked: boolean; onToggle: () => void }) {
  return (
    <Pressable onPress={onToggle} style={styles.checkRow}>
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={22} color={checked ? Colors.primaryLight : Colors.textMuted} style={styles.checkbox} />
      <View style={styles.checkContent}>
        <Text style={[styles.checkText, checked && styles.checkedText]}>{item.task}</Text>
        <View style={styles.checkMeta}>
          <SystemBadge system={item.system} />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function SetupTaskItem({ task, onToggle }: { task: DailyTask; onToggle: () => void }) {
  const isDone = task.status === 'done';
  return (
    <Pressable onPress={onToggle} style={styles.checkRow}>
      <Ionicons name={isDone ? 'checkbox' : 'square-outline'} size={22} color={isDone ? Colors.primaryLight : Colors.textMuted} style={styles.checkbox} />
      <View style={styles.checkContent}>
        <Text style={[styles.checkText, isDone && styles.checkedText]}>{task.task}</Text>
        <View style={styles.checkMeta}>
          <View style={styles.categoryChip}>
            <Text style={styles.categoryChipText}>{task.category}</Text>
          </View>
          <Text style={styles.timeText}>{task.dueTime} · {task.estimatedMinutes}m</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ChecklistScreen() {
  const [mode, setMode] = useState<TabMode>('setup-tasks');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ daily: true });
  const { checklist, checked, toggle: toggleChecklist, resetAll: resetChecklist, totalItems, totalChecked } = useChecklist();
  const { tasks, bySetup, completedCount, totalCount, completionRate, toggleTask, resetAll: resetTasks } = useDailyTasks();
  const { tasks: seedTasks, byBatch, completedCount: seedDone, totalCount: seedTotal, completionRate: seedRate, toggleTask: toggleSeedTask } = useSeedTasks();

  const toggleSection = useCallback((key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <GradientBackground>
      {/* Mode Toggle */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modeToggle}>
        <Pressable onPress={() => setMode('setup-tasks')} style={[styles.modeBtn, mode === 'setup-tasks' && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, mode === 'setup-tasks' && styles.modeBtnTextActive]}>Setup Tasks</Text>
        </Pressable>
        <Pressable onPress={() => setMode('maintenance')} style={[styles.modeBtn, mode === 'maintenance' && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, mode === 'maintenance' && styles.modeBtnTextActive]}>Maintenance</Text>
        </Pressable>
        <Pressable onPress={() => setMode('seed-milestones')} style={[styles.modeBtn, mode === 'seed-milestones' && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, mode === 'seed-milestones' && styles.modeBtnTextActive]}>Seed Milestones</Text>
        </Pressable>
      </ScrollView>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {mode === 'setup-tasks' ? (
          <>
            {/* Setup Tasks Progress */}
            <View style={styles.progressBar}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>{completedCount} / {totalCount} tasks completed</Text>
                <Pressable onPress={resetTasks} style={styles.resetBtn}>
                  <Ionicons name="refresh" size={16} color={Colors.primaryLight} />
                  <Text style={styles.resetText}>Reset</Text>
                </Pressable>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${completionRate}%` }]} />
              </View>
            </View>

            {/* Grouped by Setup */}
            {Object.entries(bySetup).map(([setupId, setupTasks]) => {
              const setupName = setupTasks[0]?.setupName ?? setupId;
              const doneCount = setupTasks.filter((t) => t.status === 'done').length;
              const isExpanded = expandedSections[setupId] !== false;

              return (
                <View key={setupId} style={styles.section}>
                  <Pressable onPress={() => toggleSection(setupId)} style={styles.sectionHeader}>
                    <View style={[styles.sectionIcon, { backgroundColor: Colors.primary + '26' }]}>
                      <Ionicons name="grid" size={18} color={Colors.primary} />
                    </View>
                    <View style={styles.sectionTitleArea}>
                      <Text style={styles.sectionTitle}>{setupName}</Text>
                      <Text style={styles.sectionCount}>{doneCount}/{setupTasks.length} done</Text>
                    </View>
                    <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textMuted} />
                  </Pressable>
                  {isExpanded && setupTasks.map((task) => (
                    <SetupTaskItem key={task.id} task={task} onToggle={() => toggleTask(task.id)} />
                  ))}
                </View>
              );
            })}
          </>
        ) : mode === 'maintenance' ? (
          <>
            {/* Maintenance Checklist Progress */}
            <View style={styles.progressBar}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>{totalChecked} / {totalItems} tasks completed</Text>
                <Pressable onPress={resetChecklist} style={styles.resetBtn}>
                  <Ionicons name="refresh" size={16} color={Colors.primaryLight} />
                  <Text style={styles.resetText}>Reset</Text>
                </Pressable>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${totalItems > 0 ? (totalChecked / totalItems) * 100 : 0}%` }]} />
              </View>
            </View>

            {checklist && CHECKLIST_SECTIONS.map((section) => {
              const items = checklist[section.key];
              const sectionChecked = items.filter((i) => checked[i.id]).length;
              const isExpanded = expandedSections[section.key];

              return (
                <View key={section.key} style={styles.section}>
                  <Pressable onPress={() => toggleSection(section.key)} style={styles.sectionHeader}>
                    <View style={[styles.sectionIcon, { backgroundColor: section.color + '26' }]}>
                      <Ionicons name={section.icon} size={18} color={section.color} />
                    </View>
                    <View style={styles.sectionTitleArea}>
                      <Text style={styles.sectionTitle}>{section.title}</Text>
                      <Text style={styles.sectionCount}>{sectionChecked}/{items.length} done</Text>
                    </View>
                    <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textMuted} />
                  </Pressable>
                  {isExpanded && items.map((item) => (
                    <CheckItem key={item.id} item={item} checked={!!checked[item.id]} onToggle={() => toggleChecklist(item.id)} />
                  ))}
                </View>
              );
            })}
          </>
        ) : mode === 'seed-milestones' ? (
          <>
            <View style={styles.progressBar}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>{seedDone} / {seedTotal} milestones done today</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${seedRate}%` }]} />
              </View>
            </View>

            {seedTotal === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="nutrition-outline" size={44} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No milestones due today</Text>
                <Text style={styles.emptyText}>Future seed milestones will appear here on their due date.</Text>
              </View>
            ) : (
              Object.entries(byBatch).map(([batchId, batchTasks]) => {
                const batchName = batchTasks[0]?.seedBatchName ?? batchId;
                const doneCnt = batchTasks.filter((t) => t.status === 'done').length;
                const isExpanded = expandedSections[batchId] !== false;

                return (
                  <View key={batchId} style={styles.section}>
                    <Pressable onPress={() => toggleSection(batchId)} style={styles.sectionHeader}>
                      <View style={[styles.sectionIcon, { backgroundColor: Colors.success + '26' }]}>
                        <Ionicons name="nutrition" size={18} color={Colors.success} />
                      </View>
                      <View style={styles.sectionTitleArea}>
                        <Text style={styles.sectionTitle}>{batchName}</Text>
                        <Text style={styles.sectionCount}>{doneCnt}/{batchTasks.length} done</Text>
                      </View>
                      <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textMuted} />
                    </Pressable>
                    {isExpanded && batchTasks.map((task) => (
                      <SeedTaskItem key={task.id} task={task} onToggle={() => toggleSeedTask(task.id)} />
                    ))}
                  </View>
                );
              })
            )}
          </>
        ) : null}

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },

  modeToggle: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
    gap: Spacing.xs,
  },
  modeBtn: {
    paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md, alignItems: 'center',
    borderRadius: BorderRadius.full, backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  modeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  modeBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textMuted },
  modeBtnTextActive: { color: '#fff' },

  overdueRow: { borderLeftWidth: 3, borderLeftColor: Colors.error, paddingLeft: Spacing.xs },

  emptyContainer: { alignItems: 'center', paddingTop: Spacing.xxxl, gap: Spacing.sm, paddingHorizontal: Spacing.xl },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.textSecondary },
  emptyText: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },

  progressBar: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', margin: Spacing.md, padding: Spacing.md,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  progressText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  resetBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  resetText: { fontSize: FontSize.sm, color: Colors.primaryLight, fontWeight: '600' },
  progressTrack: { height: 6, backgroundColor: Colors.surfaceVariant, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primaryLight, borderRadius: 3 },

  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', marginHorizontal: Spacing.md, marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  sectionIcon: { width: 34, height: 34, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  sectionTitleArea: { flex: 1 },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  sectionCount: { fontSize: FontSize.xs, color: Colors.textMuted },

  checkRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255, 255, 255, 0.08)', alignItems: 'flex-start',
  },
  checkbox: { marginRight: Spacing.sm, marginTop: 1 },
  checkContent: { flex: 1 },
  checkText: { fontSize: FontSize.sm, color: Colors.text, lineHeight: 20, marginBottom: Spacing.xxs },
  checkedText: { textDecorationLine: 'line-through', color: Colors.textMuted },
  checkMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  timeText: { fontSize: FontSize.xs, color: Colors.textMuted },
  categoryChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)', paddingHorizontal: Spacing.xs, paddingVertical: 1, borderRadius: BorderRadius.full,
  },
  categoryChipText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '500' },
});
