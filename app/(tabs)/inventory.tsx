import { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SearchBar } from '../../components/SearchBar';
import { useInventory } from '../../hooks/useInventory';
import type { InventoryItem, InventoryCategory } from '../../types/data';

const CATEGORY_ICONS: Record<InventoryCategory, string> = {
  seeds: 'ellipse',
  media: 'layers',
  nutrients: 'flask',
  equipment: 'construct',
  packaging: 'cube',
  other: 'ellipsis-horizontal',
};

const CATEGORY_COLORS: Record<InventoryCategory, string> = {
  seeds: Colors.nft,
  media: Colors.dutchBucket,
  nutrients: Colors.info,
  equipment: '#CE93D8',
  packaging: '#80DEEA',
  other: Colors.textMuted,
};

const CATEGORY_LABELS: Record<InventoryCategory, string> = {
  seeds: 'Seeds',
  media: 'Growing Media',
  nutrients: 'Nutrients',
  equipment: 'Equipment',
  packaging: 'Packaging',
  other: 'Other',
};

const FILTERS: ('all' | InventoryCategory)[] = ['all', 'seeds', 'media', 'nutrients', 'equipment', 'packaging'];

function InventoryCard({ item }: { item: InventoryItem }) {
  const color = CATEGORY_COLORS[item.category] ?? Colors.textMuted;
  const icon = CATEGORY_ICONS[item.category] ?? 'ellipsis-horizontal';
  const stockPercent = item.minimumStock > 0 ? Math.min(100, Math.round((item.currentQuantity / (item.minimumStock * 2)) * 100)) : 100;
  const stockColor = item.isLowStock ? Colors.error : stockPercent < 50 ? Colors.warning : Colors.success;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.categoryIcon, { backgroundColor: color + '26' }]}>
          <Ionicons name={icon as any} size={18} color={color} />
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: color + '26' }]}>
            <Text style={[styles.categoryBadgeText, { color }]}>{CATEGORY_LABELS[item.category]}</Text>
          </View>
        </View>
        {item.isLowStock && (
          <View style={styles.lowStockBadge}>
            <Ionicons name="alert-circle" size={14} color={Colors.error} />
            <Text style={styles.lowStockText}>Low</Text>
          </View>
        )}
      </View>

      <View style={styles.stockRow}>
        <View style={styles.stockInfo}>
          <Text style={styles.stockLabel}>Current</Text>
          <Text style={[styles.stockValue, item.isLowStock && { color: Colors.error }]}>
            {item.currentQuantity} {item.unit}
          </Text>
        </View>
        <View style={styles.stockInfo}>
          <Text style={styles.stockLabel}>Min. Stock</Text>
          <Text style={styles.stockMinValue}>{item.minimumStock} {item.unit}</Text>
        </View>
        <View style={styles.stockInfo}>
          <Text style={styles.stockLabel}>Restocked</Text>
          <Text style={styles.stockMinValue}>
            {new Date(item.lastRestocked).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
          </Text>
        </View>
      </View>

      <View style={styles.stockBar}>
        <View style={[styles.stockBarFill, { width: `${stockPercent}%`, backgroundColor: stockColor }]} />
      </View>

      {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
    </View>
  );
}

export default function InventoryScreen() {
  const { items, lowStockItems, loading } = useInventory();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    let results = items;
    if (categoryFilter !== 'all') {
      results = results.filter((i) => i.category === categoryFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter((i) => i.name.toLowerCase().includes(q));
    }
    return results;
  }, [items, search, categoryFilter]);

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading inventory...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.screenHeader}>
        <Text style={styles.screenTitle}>Inventory</Text>
        <Text style={styles.screenSubtitle}>
          {items.length} items · {lowStockItems.length} low stock
        </Text>
      </View>

      <SearchBar value={search} onChangeText={setSearch} placeholder="Search inventory..." />

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setCategoryFilter(f)}
            style={[styles.filterChip, categoryFilter === f && styles.filterActive]}
          >
            <Text style={[styles.filterText, categoryFilter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : CATEGORY_LABELS[f as InventoryCategory]}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <InventoryCard item={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No inventory items found</Text>}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },

  screenHeader: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  screenTitle: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  screenSubtitle: { fontSize: FontSize.sm, color: Colors.textMuted },

  filters: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs, gap: Spacing.xs, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.xs, fontWeight: '500', color: Colors.textSecondary },
  filterTextActive: { color: '#fff', fontWeight: '600' },

  list: { padding: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },

  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.md, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  categoryIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  cardHeaderInfo: { flex: 1 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  categoryBadge: { paddingHorizontal: Spacing.xs, paddingVertical: 1, borderRadius: BorderRadius.full, alignSelf: 'flex-start', marginTop: 2 },
  categoryBadgeText: { fontSize: FontSize.xs, fontWeight: '600' },
  lowStockBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.xs, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full,
  },
  lowStockText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.error },

  stockRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  stockInfo: {},
  stockLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  stockValue: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  stockMinValue: { fontSize: FontSize.sm, color: Colors.textSecondary },

  stockBar: { height: 4, backgroundColor: Colors.surfaceVariant, borderRadius: 2, overflow: 'hidden', marginBottom: Spacing.xs },
  stockBarFill: { height: '100%', borderRadius: 2 },

  notes: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },

  empty: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xxxl },
});
