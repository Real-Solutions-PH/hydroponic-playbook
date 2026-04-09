import { View, Text, FlatList, StyleSheet, Pressable, Image, ScrollView, TextInput } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { SearchBar } from '../../components/SearchBar';
import { useCrops } from '../../hooks/useCrops';
import { cropImages } from '../../constants/cropImages';
import { MONTHLY_CLIMATE } from '../../constants/climate';
import type { Crop } from '../../types/data';

const FILTERS = ['All', 'NFT', 'Dutch Bucket'] as const;

function CustomSlider({ value, min, max, onChange, suffix, title, icon, color }: any) {
  const [width, setWidth] = useState(0);
  
  const handleTouch = (event: any) => {
    if (width === 0) return;
    const x = event.nativeEvent.locationX;
    const percent = Math.max(0, Math.min(1, x / width));
    const val = min + Math.round(percent * (max - min));
    onChange(val);
  };

  const pct = value === null ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)));

  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderHeader}>
        <Ionicons name={icon} size={14} color={color} />
        <Text style={styles.sliderTitle}>{title}</Text>
        <TextInput 
          style={styles.sliderInput}
          value={value !== null ? String(value) : ''}
          onChangeText={(txt) => {
            if (txt === '') onChange(null);
            else {
              const val = parseInt(txt);
              if (!isNaN(val)) onChange(val);
            }
          }}
          keyboardType="numeric"
          placeholder="Any"
          placeholderTextColor={Colors.textMuted}
        />
        <Text style={styles.sliderSuffix}>{suffix}</Text>
      </View>
      <View 
        style={styles.sliderTrackContainer}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleTouch}
        onResponderMove={handleTouch}
      >
        <View style={styles.sliderTrackBackground}>
          <View style={[styles.sliderTrackActive, { width: `${pct * 100}%`, backgroundColor: color }]} />
          <View style={[styles.sliderThumb, { left: `${pct * 100}%`, borderColor: color }]} />
        </View>
      </View>
    </View>
  );
}

function CropCard({ crop, onPress }: { crop: Crop; onPress: () => void }) {
  const systemColor = crop.system === 'NFT' ? Colors.nft : Colors.dutchBucket;
  const systemBg = crop.system === 'NFT' ? Colors.nftLight : Colors.dutchBucketLight;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.imageContainer}>
        {cropImages[crop.id] ? (
          <Image source={cropImages[crop.id]} style={styles.cropImage} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name={crop.system === 'NFT' ? 'leaf' : 'nutrition'} size={48} color={systemColor} />
          </View>
        )}
        <View style={[styles.systemOverlay, { backgroundColor: systemBg }]}>
          <Ionicons name={crop.system === 'NFT' ? 'leaf' : 'nutrition'} size={12} color={systemColor} />
          <Text style={[styles.systemOverlayText, { color: systemColor }]}>{crop.system}</Text>
        </View>
        <Pressable style={styles.arrowOverlay}>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{crop.name}</Text>
        <Text style={styles.cardSubtitle}>{crop.altName}</Text>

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

        <View style={styles.tagsRow}>
          {crop.recommendedSystems.map((sys) => (
            <View key={sys} style={styles.systemTag}>
              <Text style={styles.systemTagText}>{sys}</Text>
            </View>
          ))}
        </View>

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
  const { 
    filtered, search, setSearch, filter, setFilter, loading,
    selectedMonth, handleMonthChange, temperature, sunlight, humidity,
    setTemperature, setSunlight, setHumidity
  } = useCrops();

  const [showFilters, setShowFilters] = useState(false);
  const hasActiveFilters = selectedMonth !== null || temperature !== null || sunlight !== null || humidity !== null;

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading crops...</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search crops (e.g. tomato, basil, kangkong)..." />

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollFilters}>
          {FILTERS.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterChip, filter === f && styles.filterActive]}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.envVariablesCard}>
        <Pressable 
          style={styles.envCardTop} 
          onPress={() => setShowFilters(!showFilters)}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={showFilters ? "chevron-up" : "chevron-down"} size={16} color={Colors.textMuted} />
            <Text style={[styles.envTitle, { marginLeft: Spacing.xs }]}>
              {selectedMonth ? `Environment: ${selectedMonth}` : (hasActiveFilters ? 'Manual Environment Filters' : 'Advanced Filters')}
            </Text>
          </View>
          {hasActiveFilters && (
            <Pressable 
              onPress={(e) => { e.stopPropagation(); setTemperature(null); setSunlight(null); setHumidity(null); handleMonthChange(null); }}
              style={styles.clearBtn}
            >
              <Text style={styles.clearBtnText}>Clear</Text>
            </Pressable>
          )}
        </Pressable>

        {showFilters && (
          <View style={{ marginTop: Spacing.md }}>
            <View style={{ marginBottom: Spacing.md }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollFiltersInner}>
                <Pressable 
                  onPress={() => handleMonthChange(null)} 
                  style={[styles.filterChip, selectedMonth === null && styles.filterActive]}
                >
                  <Text style={[styles.filterText, selectedMonth === null && styles.filterTextActive]}>Any Month</Text>
                </Pressable>
                {MONTHLY_CLIMATE.map((m) => (
                  <Pressable 
                    key={m.name} 
                    onPress={() => handleMonthChange(m.name)} 
                    style={[styles.filterChip, selectedMonth === m.name && styles.filterActive]}
                  >
                    <Text style={[styles.filterText, selectedMonth === m.name && styles.filterTextActive]}>{m.name.slice(0, 3)}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.slidersContainer}>
              <CustomSlider value={temperature} min={10} max={45} onChange={setTemperature} icon="thermometer-outline" color={Colors.error} title="Temperature" suffix="°C" />
              <CustomSlider value={sunlight} min={0} max={24} onChange={setSunlight} icon="sunny-outline" color={Colors.warning} title="Sunlight" suffix="h" />
              <CustomSlider value={humidity} min={10} max={100} onChange={setHumidity} icon="water-outline" color={Colors.info} title="Humidity" suffix="%" />
            </View>
          </View>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CropCard crop={item} onPress={() => router.push(`/crop/${item.id}`)} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No crops found matching "{search}"</Text>}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.md },
  filtersContainer: { paddingBottom: Spacing.xs },
  scrollFilters: { paddingHorizontal: Spacing.md, gap: Spacing.xs, paddingBottom: Spacing.xs },
  scrollFiltersInner: { gap: Spacing.xs },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.sm, fontWeight: '500', color: Colors.textSecondary },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  envVariablesCard: {
    marginHorizontal: Spacing.md, padding: Spacing.md, marginBottom: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.04)', borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  envCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  envTitle: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '600' },
  clearBtn: { backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.sm },
  clearBtnText: { color: Colors.textSecondary, fontSize: FontSize.xs },
  slidersContainer: { gap: Spacing.md },
  sliderRow: { flexDirection: 'column', gap: 4 },
  sliderHeader: { flexDirection: 'row', alignItems: 'center' },
  sliderTitle: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500', marginLeft: Spacing.xxs, flex: 1 },
  sliderInput: { color: Colors.text, fontSize: FontSize.sm, backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, minWidth: 40, textAlign: 'center' },
  sliderSuffix: { color: Colors.textMuted, fontSize: FontSize.sm, marginLeft: 4, width: 20 },
  sliderTrackContainer: { height: 24, justifyContent: 'center' },
  sliderTrackBackground: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, position: 'relative' },
  sliderTrackActive: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 3 },
  sliderThumb: { position: 'absolute', top: -7, marginLeft: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#1a1a1a', borderWidth: 2 },
  list: { padding: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: BorderRadius.xl, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)', overflow: 'hidden',
  },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },
  imageContainer: { height: 170, backgroundColor: 'rgba(255, 255, 255, 0.03)', position: 'relative' },
  cropImage: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.03)' },
  systemOverlay: {
    position: 'absolute', top: Spacing.sm, left: Spacing.sm, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.xs, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full, gap: Spacing.xxs,
  },
  systemOverlayText: { fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.5 },
  arrowOverlay: {
    position: 'absolute', top: Spacing.sm, right: Spacing.sm, width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { padding: Spacing.md },
  cardTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  cardSubtitle: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.sm },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm },
  statChip: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs, backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: Spacing.xs, paddingVertical: Spacing.xxs, borderRadius: BorderRadius.full,
  },
  statChipText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '600' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm },
  systemTag: {
    backgroundColor: Colors.nftLight, paddingHorizontal: Spacing.xs, paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: 'rgba(102, 187, 106, 0.25)',
  },
  systemTagText: { fontSize: FontSize.xs, color: Colors.nft, fontWeight: '600' },
  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs, flex: 1, marginRight: Spacing.xs },
  footerLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600', flexShrink: 1 },
  priceBadge: {
    flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: Spacing.xxs,
    backgroundColor: Colors.glass, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.xs, paddingVertical: Spacing.xxs,
  },
  priceText: { fontSize: FontSize.md, color: Colors.primaryLight, fontWeight: '700' },
  empty: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xxxl },
});
