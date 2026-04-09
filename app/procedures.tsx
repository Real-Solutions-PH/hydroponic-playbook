import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../constants/theme';
import { GradientBackground } from '../components/GradientBackground';
import { useSops } from '../hooks/useSops';
import type { SOP } from '../types/data';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  'nft-assembly': 'construct',
  'dutch-bucket-assembly': 'cube',
  'nutrient-solution': 'flask',
  germination: 'flower',
  'daily-operations': 'sunny',
  harvest: 'cut',
  'weekly-operations': 'calendar',
  biosecurity: 'shield-checkmark',
  'monthly-operations': 'build',
};

function SOPCard({ sop, onPress }: { sop: SOP; onPress: () => void }) {
  const totalSteps = sop.sections.reduce((sum, s) => sum + s.steps.length, 0);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.cardRow}>
        <View style={styles.iconWrap}>
          <Ionicons name={ICONS[sop.id] || 'document'} size={24} color={Colors.primaryLight} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.sopNumber}>{sop.sopNumber}</Text>
          <Text style={styles.cardTitle}>{sop.title}</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.metaText}>{sop.estimatedTime}</Text>
            <Text style={styles.dot}>  ·  </Text>
            <Text style={styles.metaText}>{sop.sections.length} sections, {totalSteps} steps</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </View>
    </Pressable>
  );
}

export default function ProceduresScreen() {
  const router = useRouter();
  const { sops, loading } = useSops();

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading SOPs...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Standard Operating Procedures</Text>
          <Text style={styles.headerSub}>Step-by-step guides for setup, operation, and maintenance</Text>
        </View>
      </View>
      <FlatList
        data={sops}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SOPCard sop={item} onPress={() => router.push(`/sop/${item.id}`)} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.xs, gap: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  headerSub: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.xxs },
  list: { padding: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.md, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardPressed: { opacity: 0.92 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: {
    width: 44, height: 44, borderRadius: BorderRadius.md, backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm,
  },
  cardContent: { flex: 1 },
  sopNumber: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primaryLight, textTransform: 'uppercase', letterSpacing: 0.5 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, marginTop: Spacing.xxs },
  cardMeta: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xxs },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted, marginLeft: Spacing.xxs },
  dot: { color: Colors.textMuted },
});
