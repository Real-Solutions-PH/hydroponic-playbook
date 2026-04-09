import { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SearchBar } from '../../components/SearchBar';
import type { Crop, CropsData } from '../../types/data';
import cropsData from '../../data/crops.json';

const typedCrops = cropsData as CropsData;
const allCrops: Crop[] = [...typedCrops.nft, ...typedCrops.dutchBucket];

const FILTERS = ['All', 'NFT', 'Dutch Bucket'] as const;

interface CropCardProps {
  crop: Crop;
  onPress: () => void;
}

function CropCard({ crop, onPress }: CropCardProps) {
  const systemColor = crop.system === 'NFT' ? Colors.nft : Colors.dutchBucket;
  const systemBg = crop.system === 'NFT' ? Colors.nftLight : Colors.dutchBucketLight;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      {/* Image Area */}
      <View style={styles.imageContainer}>
        {crop.image ? (
          <Image source={{ uri: crop.image }} style={styles.cropImage} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name={crop.system === 'NFT' ? 'leaf' : 'nutrition'}
              size={48}
              color={systemColor}
            />
          </View>
        )}
        {/* System badge overlay */}
        <View style={[styles.systemOverlay, { backgroundColor: systemBg }]}>
          <Ionicons
            name={crop.system === 'NFT' ? 'leaf' : 'nutrition'}
            size={12}
            color={systemColor}
          />
          <Text style={[styles.systemOverlayText, { color: systemColor }]}>{crop.system}</Text>
        </View>
        {/* Arrow button overlay */}
        <Pressable style={styles.arrowOverlay}>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      </View>

      {/* Title Section */}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{crop.name}</Text>
        <Text style={styles.cardSubtitle}>{crop.altName}</Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Ionicons name="water-outline" size={12} color={Colors.info} />
            <Text style={styles.statChipText}>pH {crop.ph.min}-{crop.ph.max}</Text>
          </View>
          <View style={styles.statChip}>
            <Ionicons name="flash-outline" size={12} color={Colors.warning} />
            <Text style={styles.statChipText}>EC {crop.ec.min}-{crop.ec.max}</Text>
          </View>
          <View style={styles.statChip}>
            <Ionicons name="sunny-outline" size={12} color={Colors.warning} />
            <Text style={styles.statChipText}>{crop.sunlight}</Text>
          </View>
          <View style={styles.statChip}>
            <Ionicons name="thermometer-outline" size={12} color={Colors.error} />
            <Text style={styles.statChipText}>{crop.temperature.min}-{crop.temperature.max}°C</Text>
          </View>
        </View>

        {/* Recommended Systems Tags */}
        <View style={styles.tagsRow}>
          {crop.recommendedSystems.map((sys) => (
            <View key={sys} style={styles.systemTag}>
              <Text style={styles.systemTagText}>{sys}</Text>
            </View>
          ))}
        </View>

        {/* Footer: Harvest + Price */}
        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Ionicons name="calendar-outline" size={14} color={Colors.primaryLight} />
            <Text style={styles.footerLabel}>{crop.harvestCycle}</Text>
          </View>
          <View style={styles.priceBadge}>
            <Ionicons name="pricetag-outline" size={13} color={Colors.primaryLight} />
            <Text style={styles.priceText}>₱{crop.localPrice}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function CropsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    let results = allCrops;
    if (filter !== 'All') {
      results = results.filter((c) => c.system === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.altName.toLowerCase().includes(q)
      );
    }
    return results;
  }, [search, filter]);

  return (
    <GradientBackground>
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search crops (e.g. tomato, basil, kangkong)..."
      />

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, filter === f && styles.filterActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CropCard crop={item} onPress={() => router.push(`/crop/${item.id}`)} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>No crops found matching "{search}"</Text>
        }
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xs,
    gap: Spacing.xs,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  filterActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    padding: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.xxxl,
  },
  // Card
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  // Image Area
  imageContainer: {
    height: 170,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    position: 'relative',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  systemOverlay: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xxs,
  },
  systemOverlayText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  arrowOverlay: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Body
  cardBody: {
    padding: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  cardSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  // Stats chips
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statChipText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  // System tags
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  systemTag: {
    backgroundColor: Colors.nftLight,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(102, 187, 106, 0.25)',
  },
  systemTagText: {
    fontSize: FontSize.xs,
    color: Colors.nft,
    fontWeight: '600',
  },
  // Footer
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    flex: 1,
    marginRight: Spacing.xs,
  },
  footerLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
    flexShrink: 1,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: Spacing.xxs,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxs,
  },
  priceText: {
    fontSize: FontSize.md,
    color: Colors.primaryLight,
    fontWeight: '700',
  },
  empty: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: FontSize.md,
    marginTop: Spacing.xxxl,
  },
});
