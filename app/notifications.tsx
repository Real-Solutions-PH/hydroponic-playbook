import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../constants/theme';
import { GradientBackground } from '../components/GradientBackground';
import { useNotifications } from '../hooks/useNotifications';
import type { AppNotification, NotificationType } from '../types/data';

const TYPE_CONFIG: Record<NotificationType, { icon: string; color: string }> = {
  harvest: { icon: 'cut-outline', color: Colors.success },
  'low-stock': { icon: 'alert-circle-outline', color: Colors.error },
  checklist: { icon: 'checkbox-outline', color: Colors.primary },
  measurement: { icon: 'speedometer-outline', color: Colors.info },
  maintenance: { icon: 'construct-outline', color: Colors.warning },
  alert: { icon: 'warning-outline', color: Colors.error },
};

function NotificationCard({ notification, onPress }: { notification: AppNotification; onPress: () => void }) {
  const config = TYPE_CONFIG[notification.type] ?? { icon: 'notifications-outline', color: Colors.textMuted };
  const timeAgo = getTimeAgo(notification.timestamp);

  return (
    <Pressable onPress={onPress} style={[styles.card, !notification.read && styles.cardUnread]}>
      <View style={[styles.iconWrap, { backgroundColor: config.color + '26' }]}>
        <Ionicons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, !notification.read && styles.cardTitleUnread]}>{notification.title}</Text>
          {!notification.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.cardMessage}>{notification.message}</Text>
        <Text style={styles.cardTime}>{timeAgo}</Text>
      </View>
    </Pressable>
  );
}

function getTimeAgo(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const handlePress = (notification: AppNotification) => {
    markAsRead(notification.id);
  };

  return (
    <GradientBackground>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <Pressable onPress={markAllAsRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Read All</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NotificationCard notification={item} onPress={() => handlePress(item)} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No notifications yet</Text>
          </View>
        }
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md, paddingBottom: Spacing.xs, gap: Spacing.sm,
  },
  backBtn: { padding: Spacing.xxs },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  countBadge: {
    backgroundColor: Colors.error, borderRadius: 10, minWidth: 20, height: 20,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5,
  },
  countText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  markAllBtn: { padding: Spacing.xxs },
  markAllText: { fontSize: FontSize.sm, color: Colors.primaryLight, fontWeight: '600' },

  list: { padding: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },

  card: {
    flexDirection: 'row', backgroundColor: 'rgba(255, 255, 255, 0.04)', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.xs, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardUnread: { backgroundColor: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.15)' },
  iconWrap: {
    width: 40, height: 40, borderRadius: BorderRadius.md, alignItems: 'center',
    justifyContent: 'center', marginRight: Spacing.sm,
  },
  cardContent: { flex: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  cardTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary },
  cardTitleUnread: { color: Colors.text, fontWeight: '700' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  cardMessage: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18, marginTop: 2 },
  cardTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xxs },

  emptyContainer: { alignItems: 'center', paddingTop: Spacing.jumbo },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.sm },
});
