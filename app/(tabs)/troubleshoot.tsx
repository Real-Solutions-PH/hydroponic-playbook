import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SearchBar } from '../../components/SearchBar';
import { SystemBadge } from '../../components/Badge';
import type { TroubleshootItem } from '../../types/data';
import troubleshootData from '../../data/troubleshooting.json';

const typedTroubleshoot = troubleshootData as TroubleshootItem[];

const SEVERITY_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  high: { color: Colors.error, bg: Colors.errorLight, label: 'Urgent' },
  medium: { color: Colors.warning, bg: Colors.warningLight, label: 'Moderate' },
  low: { color: Colors.info, bg: Colors.infoLight, label: 'Low' },
};

interface ProblemCardProps {
  item: TroubleshootItem;
  expanded: boolean;
  onToggle: () => void;
}

function ProblemCard({ item, expanded, onToggle }: ProblemCardProps) {
  const sev = SEVERITY_CONFIG[item.severity] || SEVERITY_CONFIG.medium;

  return (
    <Pressable onPress={onToggle} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.severityDot, { backgroundColor: sev.color }]} />
        <View style={styles.cardTitleArea}>
          <Text style={styles.cardTitle}>{item.problem}</Text>
          <View style={styles.cardBadges}>
            <SystemBadge system={item.system} />
            <View style={[styles.severityBadge, { backgroundColor: sev.bg }]}>
              <Text style={[styles.severityText, { color: sev.color }]}>{sev.label}</Text>
            </View>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={Colors.textMuted}
        />
      </View>

      {expanded && (
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="alert-circle" size={16} color={Colors.warning} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>LIKELY CAUSE</Text>
              <Text style={styles.detailText}>{item.cause}</Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>SOLUTION</Text>
              <Text style={styles.detailText}>{item.solution}</Text>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default function TroubleshootScreen() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (!search.trim()) return typedTroubleshoot;
    const q = search.toLowerCase();
    return typedTroubleshoot.filter(
      (i) =>
        i.problem.toLowerCase().includes(q) ||
        i.cause.toLowerCase().includes(q) ||
        i.solution.toLowerCase().includes(q)
    );
  }, [search]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <GradientBackground>
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search problems (e.g. yellow leaves, algae)..."
      />
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.map((item) => (
          <ProblemCard
            key={item.id}
            item={item}
            expanded={!!expanded[item.id]}
            onToggle={() => toggleExpand(item.id)}
          />
        ))}
        {filtered.length === 0 && (
          <Text style={styles.empty}>No problems found matching "{search}"</Text>
        )}
        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: Spacing.md,
    paddingTop: Spacing.xs,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
  },
  severityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: Spacing.xxs,
    marginRight: Spacing.sm,
  },
  cardTitleArea: {
    flex: 1,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xxs,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  severityBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  severityText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    padding: Spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  detailIcon: {
    marginRight: Spacing.sm,
    marginTop: Spacing.xxs,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: Spacing.xxs,
  },
  detailText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
  },
  empty: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: FontSize.md,
    marginTop: Spacing.xxxl,
  },
});
