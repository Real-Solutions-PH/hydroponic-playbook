import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../constants/theme';
import { GradientBackground } from '../components/GradientBackground';
import { Card } from '../components/Card';
import { useQuickReference } from '../hooks/useQuickReference';

export default function ReferenceScreen() {
  const router = useRouter();
  const { systemComparison, financials, nutrientMixing, revenueChannels, loading } = useQuickReference();

  if (loading || !systemComparison || !financials) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading reference data...</Text>
        </View>
      </GradientBackground>
    );
  }

  const { nft, dutchBucket } = systemComparison;
  const rows = [
    { label: 'pH Target', nft: nft.phTarget, db: dutchBucket.phTarget },
    { label: 'EC (Seedling)', nft: nft.ecSeedling, db: dutchBucket.ecSeedling },
    { label: 'EC (Mature)', nft: nft.ecMature, db: dutchBucket.ecMature },
    { label: 'Reservoir', nft: nft.reservoirSize, db: dutchBucket.reservoirSize },
    { label: 'Pump Cycle', nft: nft.pumpCycle, db: dutchBucket.pumpCycle },
    { label: 'Top-Up', nft: nft.topUpFrequency, db: dutchBucket.topUpFrequency },
    { label: 'Reservoir Change', nft: nft.fullReservoirChange, db: dutchBucket.fullReservoirChange },
    { label: 'Max Temp', nft: nft.maxSolutionTemp, db: dutchBucket.maxSolutionTemp },
    { label: 'Harvest Cycle', nft: nft.harvestCycle, db: dutchBucket.harvestCycle },
    { label: 'Daily Time', nft: nft.dailyTime, db: dutchBucket.dailyTime },
  ];

  const { year1, scalePath } = financials;

  return (
    <GradientBackground>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Quick Reference</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* System Comparison */}
        <Card style={styles.tableCard}>
          <Text style={styles.tableTitle}>System Comparison</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.labelCol]}>Parameter</Text>
            <Text style={[styles.tableHeaderCell, styles.nftCol]}>NFT</Text>
            <Text style={[styles.tableHeaderCell, styles.dbCol]}>Dutch Bucket</Text>
          </View>
          {rows.map((row, i) => (
            <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
              <Text style={[styles.tableCell, styles.labelCol, styles.tableLabelText]}>{row.label}</Text>
              <Text style={[styles.tableCell, styles.nftCol]}>{row.nft}</Text>
              <Text style={[styles.tableCell, styles.dbCol]}>{row.db}</Text>
            </View>
          ))}
        </Card>

        {/* Year 1 Financials */}
        <Card>
          <Text style={styles.cardTitle}>Year 1 Financials (PHP)</Text>
          <View style={styles.finGrid}>
            <View style={[styles.finItem, { backgroundColor: Colors.nftLight }]}>
              <Text style={styles.finLabel}>NFT Net Income</Text>
              <Text style={[styles.finValue, { color: Colors.nft }]}>{year1.nftAnnualNet.toLocaleString()}</Text>
              <Text style={styles.finSub}>ROI: {year1.nftROI}</Text>
            </View>
            <View style={[styles.finItem, { backgroundColor: Colors.dutchBucketLight }]}>
              <Text style={styles.finLabel}>Dutch Bucket Net</Text>
              <Text style={[styles.finValue, { color: Colors.dutchBucket }]}>{year1.dutchAnnualNet.toLocaleString()}</Text>
              <Text style={styles.finSub}>ROI: {year1.dutchROI}</Text>
            </View>
            <View style={[styles.finItem, styles.finItemFull, { backgroundColor: Colors.successLight }]}>
              <Text style={styles.finLabel}>Combined Year 1</Text>
              <Text style={[styles.finValue, { color: Colors.primaryLight }]}>{year1.combinedAnnualNet.toLocaleString()}</Text>
              <Text style={styles.finSub}>Investment: {year1.combinedInvestment.toLocaleString()} | ROI: {year1.combinedROI}</Text>
            </View>
          </View>
        </Card>

        {/* Scale Path */}
        <Card>
          <Text style={styles.cardTitle}>5-Year Scale Path</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { flex: 0.5 }]}>Year</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1 }]}>NFT Units</Text>
            <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Buckets</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Annual Net</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Cumulative</Text>
          </View>
          {scalePath.map((row, i) => (
            <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
              <Text style={[styles.tableCell, { flex: 0.5, fontWeight: '700' }]}>{row.year}</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{row.nftUnits}</Text>
              <Text style={[styles.tableCell, { flex: 0.8 }]}>{row.dutchBuckets}</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{(row.annualNet / 1000).toFixed(1)}k</Text>
              <Text style={[styles.tableCell, { flex: 1, color: Colors.primaryLight, fontWeight: '600' }]}>{(row.cumulativeNet / 1000).toFixed(1)}k</Text>
            </View>
          ))}
        </Card>

        {/* Nutrient Mixing */}
        {nutrientMixing && (
          <Card>
            <View style={styles.cardTitleRow}>
              <Ionicons name="flask" size={20} color={Colors.primaryLight} />
              <Text style={[styles.cardTitle, { marginLeft: Spacing.xs }]}>Nutrient Mixing Steps</Text>
            </View>
            {nutrientMixing.steps.map((step, i) => {
              const isCritical = step.startsWith('CRITICAL');
              return (
                <View key={i} style={styles.stepRow}>
                  <View style={[styles.stepNumber, isCritical && { backgroundColor: Colors.errorLight }]}>
                    <Text style={[styles.stepNumberText, isCritical && { color: Colors.error }]}>{isCritical ? '!' : i + 1}</Text>
                  </View>
                  <Text style={[styles.stepText, isCritical && styles.criticalText]}>{step}</Text>
                </View>
              );
            })}
          </Card>
        )}

        {/* Revenue Channels */}
        <Card>
          <Text style={styles.cardTitle}>Revenue Channels</Text>
          {revenueChannels.map((ch, i) => (
            <View key={i} style={styles.channelRow}>
              <View style={styles.channelBar}>
                <View style={[styles.channelFill, { width: `${ch.percent}%` }]} />
              </View>
              <View>
                <Text style={styles.channelName}>{ch.channel} ({ch.percent}%)</Text>
                <Text style={styles.channelDetail}>{ch.bestFor}</Text>
                <Text style={styles.channelPricing}>{ch.pricing}</Text>
              </View>
            </View>
          ))}
        </Card>

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, gap: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  scrollView: { flex: 1 },
  content: { padding: Spacing.md },
  tableCard: { padding: 0, overflow: 'hidden' },
  tableTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, padding: Spacing.md, paddingBottom: Spacing.xs },
  cardTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  tableHeader: { flexDirection: 'row', backgroundColor: 'rgba(46, 125, 50, 0.35)', paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  tableHeaderCell: { flex: 1, fontSize: FontSize.xs, fontWeight: '700', color: '#fff', textTransform: 'uppercase', letterSpacing: 0.3 },
  labelCol: { flex: 1.2 }, nftCol: { flex: 1.1 }, dbCol: { flex: 1.1 },
  tableRow: { flexDirection: 'row', paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  tableRowAlt: { backgroundColor: 'rgba(255, 255, 255, 0.03)' },
  tableCell: { flex: 1, fontSize: FontSize.xs, color: Colors.textSecondary },
  tableLabelText: { fontWeight: '600', color: Colors.text },
  finGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  finItem: { flex: 1, minWidth: 140, padding: Spacing.sm, borderRadius: BorderRadius.md },
  finItemFull: { flex: 2, minWidth: '100%' },
  finLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '600', marginBottom: Spacing.xxs },
  finValue: { fontSize: FontSize.xxl, fontWeight: '800' },
  finSub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xxs },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm },
  stepNumber: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.08)', alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm, marginTop: 1 },
  stepNumberText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primaryLight },
  stepText: { flex: 1, fontSize: FontSize.sm, color: Colors.text, lineHeight: 20 },
  criticalText: { color: Colors.error, fontWeight: '700' },
  channelRow: { marginBottom: Spacing.sm },
  channelBar: { height: 6, backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 3, marginBottom: Spacing.xxs, overflow: 'hidden' },
  channelFill: { height: '100%', backgroundColor: Colors.primaryLight, borderRadius: 3 },
  channelName: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  channelDetail: { fontSize: FontSize.xs, color: Colors.textSecondary },
  channelPricing: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },
});
