import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { Card } from '../../components/Card';
import { InfoGrid } from '../../components/InfoRow';
import { SystemBadge, Badge } from '../../components/Badge';
import { useCrop } from '../../hooks/useCrops';
import { cropImages } from '../../constants/cropImages';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color?: string;
}

function StatCard({ icon, label, value, color = Colors.primaryLight }: StatCardProps) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export default function CropDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { crop, loading } = useCrop(id);

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.center}>
          <Text style={{ color: Colors.textMuted }}>Loading...</Text>
        </View>
      </GradientBackground>
    );
  }

  if (!crop) {
    return (
      <GradientBackground>
        <View style={styles.center}>
          <Text style={{ color: Colors.text }}>Crop not found</Text>
        </View>
      </GradientBackground>
    );
  }

  const isNFT = crop.system === 'NFT';
  const accentColor = isNFT ? Colors.nft : Colors.dutchBucket;

  return (
    <>
      <Stack.Screen options={{ title: crop.name }} />
      <GradientBackground>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          {cropImages[id] ? (
            <View style={styles.cropImageContainer}>
              <Image
                source={cropImages[id]}
                style={styles.cropImage}
                resizeMode="cover"
              />
              <View style={[styles.cropImageBadge, { backgroundColor: isNFT ? Colors.nftLight : Colors.dutchBucketLight }]}>
                <Ionicons
                  name={isNFT ? 'leaf' : 'nutrition'}
                  size={14}
                  color={accentColor}
                />
              </View>
            </View>
          ) : (
            <View style={[styles.headerIcon, { backgroundColor: isNFT ? Colors.nftLight : Colors.dutchBucketLight }]}>
              <Ionicons
                name={isNFT ? 'leaf' : 'nutrition'}
                size={36}
                color={accentColor}
              />
            </View>
          )}
          <Text style={styles.name}>{crop.name}</Text>
          <Text style={styles.altName}>{crop.altName}</Text>
          <View style={styles.badges}>
            <SystemBadge system={crop.system} />
            <Badge label={`PHP ${crop.localPrice}`} color={Colors.primaryLight} />
          </View>
        </View>

        {/* Key Stats */}
        <View style={styles.statsGrid}>
          <StatCard icon="water" label="pH Range" value={`${crop.ph.min} - ${crop.ph.max}`} color={Colors.info} />
          <StatCard icon="flash" label="EC (mS/cm)" value={`${crop.ec.min} - ${crop.ec.max}`} color={Colors.warning} />
          <StatCard icon="timer" label="Harvest" value={crop.harvestCycle} color={Colors.success} />
          <StatCard icon="resize" label="Yield" value={crop.yieldPerPlant} color="#CE93D8" />
        </View>

        {/* Growing Conditions */}
        <Card>
          <Text style={styles.sectionTitle}>Growing Conditions</Text>
          <InfoGrid
            items={[
              { label: 'Sunlight', value: crop.sunlight },
              { label: 'Temperature', value: `${crop.temperature.min}-${crop.temperature.max}°C` },
              { label: 'Humidity', value: crop.humidity },
              {
                label: 'EC (Seedling)',
                value: crop.ecSeedling
                  ? `${crop.ecSeedling.min}-${crop.ecSeedling.max} mS/cm`
                  : 'N/A',
              },
            ]}
          />
        </Card>

        {/* Germination */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="flower" size={18} color={Colors.primaryLight} />
            <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
              {crop.propagation === 'seed' ? 'Germination' : 'Propagation'}
            </Text>
          </View>
          <View style={styles.germInfo}>
            <Text style={styles.germMethod}>{crop.germination.method}</Text>
            <View style={styles.germStats}>
              <View style={styles.germStat}>
                <Text style={styles.germStatLabel}>Light Needed</Text>
                <Text style={styles.germStatValue}>
                  {crop.germination.needsLight ? 'Yes' : 'No'}
                </Text>
              </View>
              <View style={styles.germStat}>
                <Text style={styles.germStatLabel}>Days to Sprout</Text>
                <Text style={styles.germStatValue}>{crop.germination.daysToSprout}</Text>
              </View>
              <View style={styles.germStat}>
                <Text style={styles.germStatLabel}>Temp Range</Text>
                <Text style={styles.germStatValue}>{crop.germination.tempRange}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Growth Notes */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="trending-up" size={18} color={Colors.primaryLight} />
            <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
              Growth & Harvest Notes
            </Text>
          </View>
          <Text style={styles.notesText}>{crop.growthNotes}</Text>
        </Card>

        {/* Suitability */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="sunny" size={18} color={Colors.warning} />
            <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
              San Luis Suitability
            </Text>
          </View>
          <Text style={styles.notesText}>{crop.suitability}</Text>
        </Card>

        {/* Growth Lifecycle */}
        {crop.lifecycle && crop.lifecycle.length > 0 && (
          <Card>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="git-branch" size={18} color={Colors.primaryLight} />
              <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
                Growth Lifecycle
              </Text>
            </View>
            {crop.lifecycle.map((stage, i) => {
              const isLast = i === crop.lifecycle!.length - 1;
              return (
                <View key={i} style={styles.lifecycleStage}>
                  <View style={styles.timelineRail}>
                    <View style={styles.lifecycleNumber}>
                      <Text style={styles.lifecycleNumberText}>{i + 1}</Text>
                    </View>
                    {!isLast && <View style={styles.timelineLine} />}
                  </View>
                  <View style={styles.lifecycleContent}>
                    <Text style={styles.lifecycleStageName}>{stage.stage}</Text>
                    <Text style={styles.lifecycleDuration}>{stage.duration}</Text>
                    {stage.steps.map((step, j) => {
                      const isCritical = step.startsWith('CRITICAL');
                      return (
                        <View key={j} style={styles.lifecycleStep}>
                          <Text style={[styles.lifecycleBullet, isCritical && { color: Colors.error }]}>
                            {isCritical ? '!' : '\u2022'}
                          </Text>
                          <Text
                            style={[styles.lifecycleStepText, isCritical && styles.criticalStepText]}
                          >
                            {step}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </Card>
        )}

        {/* Harvest & Storage */}
        {crop.harvestAndStorage && (
          <Card>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="basket" size={18} color={Colors.success} />
              <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
                Harvest & Storage
              </Text>
            </View>
            <View style={styles.harvestSection}>
              <View style={styles.harvestRow}>
                <Text style={styles.harvestLabel}>Harvest Method</Text>
                <Text style={styles.harvestValue}>{crop.harvestAndStorage.harvestMethod}</Text>
              </View>
              <View style={styles.harvestRow}>
                <Text style={styles.harvestLabel}>Post-Harvest</Text>
                <Text style={styles.harvestValue}>{crop.harvestAndStorage.postHarvest}</Text>
              </View>
              <View style={styles.harvestRow}>
                <Text style={styles.harvestLabel}>Storage</Text>
                <Text style={styles.harvestValue}>{crop.harvestAndStorage.storage}</Text>
              </View>
              <View style={styles.harvestRow}>
                <Text style={styles.harvestLabel}>Shelf Life</Text>
                <Text style={styles.harvestValue}>{crop.harvestAndStorage.shelfLife}</Text>
              </View>
              <View style={styles.harvestTip}>
                <Ionicons name="bulb" size={14} color={Colors.warning} />
                <Text style={styles.harvestTipText}>{crop.harvestAndStorage.tips}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Risks & Mitigation */}
        {crop.risks && crop.risks.length > 0 && (
          <Card>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
                Risks & Mitigation
              </Text>
            </View>
            {crop.risks.map((risk, i) => {
              const severityColor =
                risk.severity === 'high'
                  ? Colors.error
                  : risk.severity === 'medium'
                    ? Colors.warning
                    : Colors.info;
              return (
                <View key={i} style={styles.riskItem}>
                  <View style={styles.riskHeader}>
                    <View style={[styles.severityDot, { backgroundColor: severityColor }]} />
                    <Text style={styles.riskName}>{risk.risk}</Text>
                    <View style={[styles.severityBadge, { backgroundColor: severityColor + '26' }]}>
                      <Text style={[styles.severityText, { color: severityColor }]}>
                        {risk.severity.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.riskDetail}>
                    <Text style={styles.riskDetailLabel}>Symptoms</Text>
                    <Text style={styles.riskDetailText}>{risk.symptoms}</Text>
                  </View>
                  <View style={styles.riskDetail}>
                    <Text style={[styles.riskDetailLabel, { color: Colors.error }]}>Treatment</Text>
                    <Text style={styles.riskDetailText}>{risk.treatment}</Text>
                  </View>
                  <View style={styles.riskDetail}>
                    <Text style={[styles.riskDetailLabel, { color: Colors.success }]}>
                      Prevention
                    </Text>
                    <Text style={styles.riskDetailText}>{risk.prevention}</Text>
                  </View>
                  <View style={styles.riskDetail}>
                    <Text style={[styles.riskDetailLabel, { color: Colors.info }]}>Adjustment</Text>
                    <Text style={styles.riskDetailText}>{risk.adjustment}</Text>
                  </View>
                </View>
              );
            })}
          </Card>
        )}

        {/* Pests & Warnings */}
        {(crop.pests.length > 0 || crop.avoidNotes) && (
          <Card>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="warning" size={18} color={Colors.error} />
              <Text style={[styles.sectionTitle, { marginLeft: Spacing.xs, marginBottom: 0 }]}>
                Watch Out For
              </Text>
            </View>
            {crop.pests.map((pest, i) => (
              <View key={i} style={styles.pestRow}>
                <Ionicons name="bug" size={14} color={Colors.warning} />
                <Text style={styles.pestText}>{pest}</Text>
              </View>
            ))}
            {crop.avoidNotes && (
              <View style={styles.avoidBox}>
                <Text style={styles.avoidLabel}>AVOID</Text>
                <Text style={styles.avoidText}>{crop.avoidNotes}</Text>
              </View>
            )}
          </Card>
        )}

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
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  cropImageContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  cropImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cropImageBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  name: {
    fontSize: FontSize.xxxl,
    fontWeight: '800',
    color: Colors.text,
  },
  altName: {
    fontSize: FontSize.md,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xxs,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statValue: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.xxs,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  germInfo: {
    marginTop: Spacing.xxs,
  },
  germMethod: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  germStats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  germStat: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  germStatLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xxs,
  },
  germStatValue: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  notesText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  pestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  pestText: {
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  avoidBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.errorLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  avoidLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.error,
    letterSpacing: 0.5,
    marginBottom: Spacing.xxs,
  },
  avoidText: {
    fontSize: FontSize.sm,
    color: Colors.error,
    lineHeight: 20,
  },
  lifecycleStage: {
    flexDirection: 'row',
    marginTop: Spacing.md,
  },
  timelineRail: {
    alignItems: 'center',
    width: 32,
    marginRight: Spacing.sm,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.primaryLight,
    opacity: 0.35,
    marginTop: Spacing.xxs,
  },
  lifecycleNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight + '22',
    borderWidth: 2,
    borderColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lifecycleNumberText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.primaryLight,
  },
  lifecycleContent: {
    flex: 1,
    paddingBottom: Spacing.md,
  },
  lifecycleStageName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.xxs,
  },
  lifecycleDuration: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  lifecycleStep: {
    flexDirection: 'row',
    marginTop: Spacing.xxs,
  },
  lifecycleBullet: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginRight: Spacing.xs,
    lineHeight: 20,
    fontWeight: '700',
  },
  lifecycleStepText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  criticalStepText: {
    color: Colors.error,
    fontWeight: '700',
  },
  harvestSection: {
    marginTop: Spacing.xs,
  },
  harvestRow: {
    marginTop: Spacing.sm,
  },
  harvestLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: Spacing.xxs,
  },
  harvestValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
  },
  harvestTip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
    gap: Spacing.xs,
  },
  harvestTipText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 20,
  },
  riskItem: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  riskName: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  severityBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  severityText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  riskDetail: {
    marginTop: Spacing.sm,
  },
  riskDetailLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: Spacing.xxs,
  },
  riskDetailText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
