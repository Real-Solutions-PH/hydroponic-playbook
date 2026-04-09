import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SystemBadge } from '../../components/Badge';
import type { ChecklistItem, ChecklistData } from '../../types/data';
import checklistData from '../../data/checklist.json';

const typedChecklist = checklistData as ChecklistData;

type SectionKey = keyof ChecklistData;

const SECTIONS: { key: SectionKey; title: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { key: 'daily', title: 'Daily (Every Morning)', icon: 'sunny', color: Colors.warning },
  { key: 'every2to3Days', title: 'Every 2-3 Days', icon: 'calendar', color: Colors.info },
  { key: 'weekly', title: 'Weekly', icon: 'calendar-outline', color: Colors.primary },
  { key: 'biweekly', title: 'Every 2 Weeks', icon: 'repeat', color: Colors.primaryLight },
  { key: 'monthly', title: 'Monthly', icon: 'analytics', color: Colors.dutchBucket },
];

interface CheckItemProps {
  item: ChecklistItem;
  checked: boolean;
  onToggle: () => void;
}

function CheckItem({ item, checked, onToggle }: CheckItemProps) {
  return (
    <Pressable onPress={onToggle} style={styles.checkRow}>
      <Ionicons
        name={checked ? 'checkbox' : 'square-outline'}
        size={22}
        color={checked ? Colors.primaryLight : Colors.textMuted}
        style={styles.checkbox}
      />
      <View style={styles.checkContent}>
        <Text style={[styles.checkText, checked && styles.checkedText]}>
          {item.task}
        </Text>
        <View style={styles.checkMeta}>
          <SystemBadge system={item.system} />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ChecklistScreen() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ daily: true });

  const toggle = useCallback((id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleSection = useCallback((key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const resetAll = useCallback(() => setChecked({}), []);

  const totalChecked = Object.values(checked).filter(Boolean).length;
  const totalItems = SECTIONS.reduce((sum, s) => sum + typedChecklist[s.key].length, 0);

  return (
    <GradientBackground>
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.progressBar}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            {totalChecked} / {totalItems} tasks completed
          </Text>
          <Pressable onPress={resetAll} style={styles.resetBtn}>
            <Ionicons name="refresh" size={16} color={Colors.primaryLight} />
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${totalItems > 0 ? (totalChecked / totalItems) * 100 : 0}%` },
            ]}
          />
        </View>
      </View>

      {SECTIONS.map((section) => {
        const items = typedChecklist[section.key];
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
                <Text style={styles.sectionCount}>
                  {sectionChecked}/{items.length} done
                </Text>
              </View>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={Colors.textMuted}
              />
            </Pressable>

            {isExpanded &&
              items.map((item) => (
                <CheckItem
                  key={item.id}
                  item={item}
                  checked={!!checked[item.id]}
                  onToggle={() => toggle(item.id)}
                />
              ))}
          </View>
        );
      })}

      <View style={{ height: Spacing.xxxl }} />
    </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  progressBar: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  progressText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  resetText: {
    fontSize: FontSize.sm,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primaryLight,
    borderRadius: 3,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  sectionTitleArea: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionCount: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  checkRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'flex-start',
  },
  checkbox: {
    marginRight: Spacing.sm,
    marginTop: 1,
  },
  checkContent: {
    flex: 1,
  },
  checkText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
    marginBottom: Spacing.xxs,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  checkMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  timeText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
