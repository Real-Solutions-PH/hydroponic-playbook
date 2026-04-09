import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../constants/theme';
import { GradientBackground } from '../components/GradientBackground';
import { useUserProfile } from '../hooks/useUserProfile';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, loading } = useUserProfile();

  if (loading || !user) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Profile & Settings</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.primaryLight} />
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <Text style={styles.profileFarm}>{user.farmName}</Text>
          <Text style={styles.profileLocation}>
            <Ionicons name="location-outline" size={14} color={Colors.textMuted} /> {user.location}
          </Text>

          <View style={styles.profileStats}>
            <View style={styles.profileStatItem}>
              <Text style={styles.profileStatValue}>{user.setupCount}</Text>
              <Text style={styles.profileStatLabel}>Setups</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStatItem}>
              <Text style={styles.profileStatValue}>{user.activeCrops}</Text>
              <Text style={styles.profileStatLabel}>Active Crops</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStatItem}>
              <Text style={styles.profileStatValue}>
                {new Date(user.memberSince).toLocaleDateString('en-PH', { month: 'short', year: 'numeric' })}
              </Text>
              <Text style={styles.profileStatLabel}>Member Since</Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <Ionicons name="notifications-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>Notifications</Text>
              <Text style={styles.settingValue}>{user.preferences.notifications ? 'On' : 'Off'}</Text>
            </View>
            <View style={styles.settingRow}>
              <Ionicons name="alarm-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>Daily Reminder</Text>
              <Text style={styles.settingValue}>{user.preferences.dailyReminder}</Text>
            </View>
            <View style={styles.settingRow}>
              <Ionicons name="speedometer-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>Measurement Unit</Text>
              <Text style={styles.settingValue}>{user.preferences.measurementUnit}</Text>
            </View>
            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <Ionicons name="moon-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>Theme</Text>
              <Text style={styles.settingValue}>{user.preferences.theme}</Text>
            </View>
          </View>
        </View>

        {/* Account Info */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <Ionicons name="mail-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>Email</Text>
              <Text style={styles.settingValue}>{user.email}</Text>
            </View>
            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <Ionicons name="finger-print-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.settingLabel}>User ID</Text>
              <Text style={styles.settingValue}>{user.id}</Text>
            </View>
          </View>
        </View>

        {/* Quick Links */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Resources</Text>
          <View style={styles.settingCard}>
            {[
              { icon: 'book-outline', label: 'Crop Guide', route: '/(tabs)/crops' },
              { icon: 'list-outline', label: 'SOPs', route: '/procedures' },
              { icon: 'build-outline', label: 'Troubleshooting', route: '/troubleshoot' },
              { icon: 'bar-chart-outline', label: 'Quick Reference', route: '/reference' },
            ].map((item, i, arr) => (
              <Pressable
                key={item.label}
                onPress={() => router.push(item.route as any)}
                style={[styles.settingRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              >
                <Ionicons name={item.icon as any} size={20} color={Colors.primaryLight} />
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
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
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },
  scrollView: { flex: 1 },

  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, gap: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },

  profileCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', margin: Spacing.md, padding: Spacing.xl,
    borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', alignItems: 'center',
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.glass,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
    borderWidth: 2, borderColor: Colors.primary,
  },
  profileName: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  profileFarm: { fontSize: FontSize.md, color: Colors.primaryLight, marginTop: 2 },
  profileLocation: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.xxs },
  profileStats: { flexDirection: 'row', marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.08)' },
  profileStatItem: { flex: 1, alignItems: 'center' },
  profileStatValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  profileStatLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  profileStatDivider: { width: 1, backgroundColor: 'rgba(255, 255, 255, 0.12)', marginHorizontal: Spacing.sm },

  settingsSection: { paddingHorizontal: Spacing.md, marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  settingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  settingLabel: { flex: 1, fontSize: FontSize.md, color: Colors.text },
  settingValue: { fontSize: FontSize.sm, color: Colors.textSecondary },
});
