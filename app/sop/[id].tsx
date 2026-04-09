import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useSop } from '../../hooks/useSops';

interface StepItemProps {
  step: string;
  index: number;
  checked: boolean;
  onToggle: () => void;
}

function StepItem({ step, index, checked, onToggle }: StepItemProps) {
  const isCritical =
    step.toUpperCase().startsWith('CRITICAL') || step.startsWith('CRITICAL');
  return (
    <Pressable onPress={onToggle} style={styles.stepRow}>
      <Ionicons
        name={checked ? 'checkmark-circle' : 'ellipse-outline'}
        size={22}
        color={checked ? Colors.success : isCritical ? Colors.error : Colors.textMuted}
      />
      <Text
        style={[
          styles.stepText,
          checked && styles.stepChecked,
          isCritical && styles.stepCritical,
        ]}
      >
        {index + 1}. {step}
      </Text>
    </Pressable>
  );
}

export default function SOPDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sop, loading } = useSop(id);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});

  // Auto-expand all sections when sop loads
  if (sop && Object.keys(expandedSections).length === 0 && sop.sections.length > 0) {
    const initial = Object.fromEntries(sop.sections.map((_, i) => [i, true]));
    setExpandedSections(initial);
  }

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.center}>
          <Text style={{ color: Colors.textMuted }}>Loading...</Text>
        </View>
      </GradientBackground>
    );
  }

  if (!sop) {
    return (
      <GradientBackground>
        <View style={styles.center}>
          <Text style={{ color: Colors.text }}>Procedure not found</Text>
        </View>
      </GradientBackground>
    );
  }

  const totalSteps = sop.sections.reduce((sum, s) => sum + s.steps.length, 0);
  const totalChecked = Object.values(checked).filter(Boolean).length;

  const toggleCheck = (sectionIdx: number, stepIdx: number) => {
    const key = `${sectionIdx}-${stepIdx}`;
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <>
      <Stack.Screen options={{ title: sop.title }} />
      <GradientBackground>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.sopNumber}>{sop.sopNumber}</Text>
          <Text style={styles.title}>{sop.title}</Text>
          <View style={styles.meta}>
            <Ionicons name="time-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.metaText}>Est. {sop.estimatedTime}</Text>
            <Text style={styles.metaDot}>  ·  </Text>
            <Text style={styles.metaText}>{totalSteps} steps</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressText}>
            {totalChecked} / {totalSteps} steps completed
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${totalSteps > 0 ? (totalChecked / totalSteps) * 100 : 0}%` },
              ]}
            />
          </View>
        </View>

        {/* Sections */}
        {sop.sections.map((section, sIdx) => {
          const isExpanded = expandedSections[sIdx];
          const sectionChecked = section.steps.filter(
            (_, i) => checked[`${sIdx}-${i}`]
          ).length;

          return (
            <View key={sIdx} style={styles.sectionCard}>
              <Pressable onPress={() => toggleSection(sIdx)} style={styles.sectionHeader}>
                <View style={styles.sectionNumberWrap}>
                  <Text style={styles.sectionNumber}>{sIdx + 1}</Text>
                </View>
                <View style={styles.sectionTitleArea}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.sectionProgress}>
                    {sectionChecked}/{section.steps.length} steps
                  </Text>
                </View>
                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textMuted}
                />
              </Pressable>

              {isExpanded && (
                <View style={styles.stepsContainer}>
                  {section.steps.map((step, stepIdx) => (
                    <StepItem
                      key={stepIdx}
                      step={step}
                      index={stepIdx}
                      checked={!!checked[`${sIdx}-${stepIdx}`]}
                      onToggle={() => toggleCheck(sIdx, stepIdx)}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}

      </ScrollView>
      </GradientBackground>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    marginBottom: Spacing.md,
  },
  sopNumber: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.text,
    marginTop: Spacing.xxs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginLeft: Spacing.xxs,
  },
  metaDot: {
    color: Colors.textMuted,
  },
  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  progressText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primaryLight,
    borderRadius: 3,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  sectionNumberWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  sectionNumber: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primaryLight,
  },
  sectionTitleArea: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionProgress: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  stepsContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: Spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  stepText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 22,
  },
  stepChecked: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  stepCritical: {
    color: Colors.error,
    fontWeight: '700',
  },
});
