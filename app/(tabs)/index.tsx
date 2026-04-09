import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useDashboard } from '../../hooks/useDashboard';
import { useNotifications } from '../../hooks/useNotifications';
import { useUserProfile } from '../../hooks/useUserProfile';

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '26' }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const { stats, recentActivity, upcomingHarvests, alerts, loading } = useDashboard();
  const { unreadCount } = useNotifications();
  const { user } = useUserProfile();

  if (loading || !stats) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.userName}>{user?.name ?? 'Grower'}</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => router.push('/notifications')} style={styles.headerBtn}>
              <Ionicons name="notifications-outline" size={24} color={Colors.text} />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
            <Pressable onPress={() => router.push('/profile')} style={styles.headerBtn}>
              <Ionicons name="person-circle-outline" size={28} color={Colors.text} />
            </Pressable>
          </View>
        </View>

        {/* Task Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Today's Tasks</Text>
            <Text style={styles.progressCount}>
              {stats.todayTasksDone}/{stats.todayTasksTotal}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${stats.todayTasksTotal > 0 ? (stats.todayTasksDone / stats.todayTasksTotal) * 100 : 0}%` },
              ]}
            />
          </View>
          <Text style={styles.progressPercent}>{stats.taskCompletionRate}% completion rate</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard icon="grid" label="Active Setups" value={stats.activeSetups} color={Colors.primary} />
          <StatCard icon="leaf" label="Plant Batches" value={stats.activePlantBatches} color={Colors.nft} />
          <StatCard icon="cut" label="Near Harvest" value={stats.cropsNearHarvest} color={Colors.warning} />
          <StatCard icon="alert-circle" label="Low Stock" value={stats.lowStockItems} color={Colors.error} />
        </View>

        {/* Alerts */}
        {alerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alerts</Text>
            {alerts.map((alert) => {
              const alertColor = alert.type === 'danger' ? Colors.error : alert.type === 'warning' ? Colors.warning : Colors.info;
              return (
                <View key={alert.id} style={[styles.alertCard, { borderLeftColor: alertColor }]}>
                  <Ionicons
                    name={alert.type === 'danger' ? 'warning' : alert.type === 'warning' ? 'alert-circle' : 'information-circle'}
                    size={18}
                    color={alertColor}
                  />
                  <Text style={styles.alertText}>{alert.message}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Upcoming Harvests */}
        {upcomingHarvests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming Harvests</Text>
            {upcomingHarvests.map((harvest) => (
              <View key={harvest.id} style={styles.harvestCard}>
                <View style={[styles.harvestIcon, { backgroundColor: Colors.successLight }]}>
                  <Ionicons name="cut-outline" size={18} color={Colors.success} />
                </View>
                <View style={styles.harvestInfo}>
                  <Text style={styles.harvestCrop}>{harvest.cropName}</Text>
                  <Text style={styles.harvestSetup}>{harvest.setupName} · {harvest.quantity} plants</Text>
                </View>
                <View style={styles.harvestDays}>
                  <Text style={styles.harvestDaysNum}>{harvest.daysUntilHarvest}</Text>
                  <Text style={styles.harvestDaysLabel}>days</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Recent Activity */}
        {recentActivity.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {recentActivity.map((act) => (
              <View key={act.id} style={styles.activityRow}>
                <View style={styles.activityIcon}>
                  <Ionicons name={act.icon as any} size={16} color={Colors.primaryLight} />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityAction}>{act.action}</Text>
                  <Text style={styles.activityDetail}>{act.detail}</Text>
                </View>
                <Text style={styles.activityTime}>
                  {new Date(act.timestamp).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            {[
              { icon: 'add-circle-outline', label: 'Add Setup', route: '/setup/new' },
              { icon: 'leaf-outline', label: 'Add Batch', route: '/plant-batch/new' },
              { icon: 'book-outline', label: 'Crop Guide', route: '/(tabs)/crops' },
              { icon: 'build-outline', label: 'Troubleshoot', route: '/troubleshoot' },
              { icon: 'list-outline', label: 'Guides', route: '/procedures' },
              { icon: 'bar-chart-outline', label: 'Reference', route: '/reference' },
            ].map((action) => (
              <Pressable key={action.label} style={styles.quickActionBtn} onPress={() => router.push(action.route as any)}>
                <View style={styles.quickActionIcon}>
                  <Ionicons name={action.icon as any} size={22} color={Colors.primaryLight} />
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ height: Spacing.jumbo }} />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  greeting: { fontSize: FontSize.sm, color: Colors.textMuted },
  userName: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerBtn: { padding: Spacing.xxs, position: 'relative' },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: Colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },

  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  progressTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  progressCount: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primaryLight },
  progressTrack: { height: 8, backgroundColor: Colors.surfaceVariant, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primaryLight, borderRadius: 4 },
  progressPercent: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xs },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  statIcon: { width: 36, height: 36, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xs },
  statValue: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  section: { marginTop: Spacing.lg, paddingHorizontal: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },

  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 3,
    marginBottom: Spacing.xs,
  },
  alertText: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, lineHeight: 18 },

  harvestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  harvestIcon: { width: 36, height: 36, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  harvestInfo: { flex: 1 },
  harvestCrop: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  harvestSetup: { fontSize: FontSize.xs, color: Colors.textMuted },
  harvestDays: { alignItems: 'center', paddingHorizontal: Spacing.sm },
  harvestDaysNum: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.warning },
  harvestDaysLabel: { fontSize: FontSize.xs, color: Colors.textMuted },

  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  activityInfo: { flex: 1 },
  activityAction: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  activityDetail: { fontSize: FontSize.xs, color: Colors.textMuted },
  activityTime: { fontSize: FontSize.xs, color: Colors.textMuted },

  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickActionBtn: { width: '30%', alignItems: 'center', paddingVertical: Spacing.sm },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginBottom: Spacing.xxs,
  },
  quickActionLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center' },
});
