import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SystemBadge } from '../../components/Badge';
import { useDailyTasks } from '../../hooks/useDailyTasks';
import { useChecklist } from '../../hooks/useChecklist';
import type { ChecklistItem, ChecklistData, DailyTask } from '../../types/data';

const CHECKLIST_SECTIONS: { key: keyof ChecklistData; title: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { key: 'daily', title: 'Daily (Every Morning)', icon: 'sunny', color: Colors.warning },
  { key: 'every2to3Days', title: 'Every 2-3 Days', icon: 'calendar', color: Colors.info },
  { key: 'weekly', title: 'Weekly', icon: 'calendar-outline', color: Colors.primary },
  { key: 'biweekly', title: 'Every 2 Weeks', icon: 'repeat', color: Colors.primaryLight },
  { key: 'monthly', title: 'Monthly', icon: 'analytics', color: Colors.dutchBucket },
];

type TabMode = 'setup-tasks' | 'maintenance';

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

  const toggleSection = useCallback((key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <GradientBackground>
      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        <Pressable onPress={() => setMode('setup-tasks')} style={[styles.modeBtn, mode === 'setup-tasks' && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, mode === 'setup-tasks' && styles.modeBtnTextActive]}>Setup Tasks</Text>
        </Pressable>
        <Pressable onPress={() => setMode('maintenance')} style={[styles.modeBtn, mode === 'maintenance' && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, mode === 'maintenance' && styles.modeBtnTextActive]}>Maintenance</Text>
        </Pressable>
      </View>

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
        ) : (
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
        )}

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },

  modeToggle: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  modeBtn: { flex: 1, paddingVertical: Spacing.xs, alignItems: 'center', borderRadius: BorderRadius.full },
  modeBtnActive: { backgroundColor: Colors.primary },
  modeBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textMuted },
  modeBtnTextActive: { color: '#fff' },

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
