import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, Pressable, Alert, Modal, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useCrops } from '../../hooks/useCrops';
import { useSeedBatches, useSeedBatchMutations } from '../../hooks/useSeedBatches';
import { generateSeedTasks, computeHarvestDate } from '../../services/seedScheduler';
import type { Crop } from '../../types/data';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

const TASK_TYPE_LABELS: Record<string, string> = {
  'transplant': 'Transplant',
  'move-to-sunlight': 'Move to Sunlight',
  'harvest-ready': 'Harvest Ready',
};

const TASK_TYPE_COLORS: Record<string, string> = {
  'transplant': Colors.warning,
  'move-to-sunlight': '#FFF176',
  'harvest-ready': Colors.success,
};

function CropPickerModal({
  visible,
  onSelect,
  onClose,
}: {
  visible: boolean;
  onSelect: (crop: Crop) => void;
  onClose: () => void;
}) {
  const { crops, search, setSearch } = useCrops();
  const filtered = useMemo(() => {
    if (!search.trim()) return crops;
    const q = search.toLowerCase();
    return crops.filter((c) => c.name.toLowerCase().includes(q) || c.altName.toLowerCase().includes(q));
  }, [crops, search]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={modalStyles.container}>
        <View style={modalStyles.header}>
          <Text style={modalStyles.title}>Select Crop</Text>
          <Pressable onPress={onClose} style={modalStyles.closeBtn}>
            <Ionicons name="close" size={22} color={Colors.text} />
          </Pressable>
        </View>
        <TextInput
          style={modalStyles.searchInput}
          placeholder="Search crops..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
          autoFocus
        />
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <Pressable style={modalStyles.cropRow} onPress={() => { onSelect(item); onClose(); }}>
              <View style={modalStyles.cropInfo}>
                <Text style={modalStyles.cropName}>{item.name}</Text>
                <Text style={modalStyles.cropAlt}>{item.altName} · {item.harvestCycle}</Text>
              </View>
              <View style={[modalStyles.systemBadge, { backgroundColor: item.system === 'NFT' ? Colors.nftLight : Colors.dutchBucketLight }]}>
                <Text style={[modalStyles.systemText, { color: item.system === 'NFT' ? Colors.nft : Colors.dutchBucket }]}>{item.system}</Text>
              </View>
            </Pressable>
          )}
          contentContainerStyle={modalStyles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </Modal>
  );
}

export default function NewSeedBatchScreen() {
  const router = useRouter();
  const { refetch } = useSeedBatches();
  const { createSeedBatch } = useSeedBatchMutations(refetch);

  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [quantity, setQuantity] = useState('');
  const [seedingDate, setSeedingDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCropPicker, setShowCropPicker] = useState(false);

  const today = todayISO();

  const previewHarvestDate = useMemo(() => {
    if (!selectedCrop) return null;
    return computeHarvestDate(seedingDate, selectedCrop.harvestCycle);
  }, [selectedCrop, seedingDate]);

  const previewTasks = useMemo(() => {
    if (!selectedCrop || !selectedCrop.lifecycle) return [];
    return generateSeedTasks('preview', selectedCrop.name, selectedCrop.id, seedingDate, selectedCrop.lifecycle);
  }, [selectedCrop, seedingDate]);

  const handleDateDecrease = useCallback(() => {
    const d = new Date(seedingDate);
    d.setDate(d.getDate() - 1);
    setSeedingDate(d.toISOString().split('T')[0]);
  }, [seedingDate]);

  const handleDateIncrease = useCallback(() => {
    const d = new Date(seedingDate);
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    if (next.toISOString().split('T')[0] <= today) {
      setSeedingDate(next.toISOString().split('T')[0]);
    }
  }, [seedingDate, today]);

  const handleSubmit = async () => {
    if (!selectedCrop) return Alert.alert('Validation Error', 'Please select a crop.');
    if (!quantity.trim() || isNaN(Number(quantity)) || Number(quantity) <= 0) {
      return Alert.alert('Validation Error', 'Enter a valid quantity (positive number).');
    }
    if (seedingDate > today) {
      return Alert.alert('Validation Error', 'Seeding date cannot be in the future.');
    }

    setIsSubmitting(true);
    try {
      await createSeedBatch(
        {
          cropId: selectedCrop.id,
          cropName: selectedCrop.name,
          quantity: parseInt(quantity, 10),
          seedingDate,
          harvestCycle: selectedCrop.harvestCycle,
          status: 'germinating',
          notes: notes.trim(),
        },
        selectedCrop.lifecycle ?? []
      );
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to create seed batch. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientBackground>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>New Seed Batch</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <View style={styles.formGroup}>
          <Text style={styles.label}>Crop <Text style={styles.required}>*</Text></Text>
          <Pressable style={styles.cropSelector} onPress={() => setShowCropPicker(true)}>
            {selectedCrop ? (
              <View style={styles.cropSelected}>
                <Text style={styles.cropSelectedName}>{selectedCrop.name}</Text>
                <Text style={styles.cropSelectedMeta}>{selectedCrop.altName} · {selectedCrop.harvestCycle}</Text>
              </View>
            ) : (
              <Text style={styles.cropPlaceholder}>Tap to select a crop...</Text>
            )}
            <Ionicons name="chevron-down" size={18} color={Colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Quantity (seeds / seedlings) <Text style={styles.required}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 50"
            placeholderTextColor={Colors.textMuted}
            keyboardType="number-pad"
            value={quantity}
            onChangeText={setQuantity}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Seeding Date <Text style={styles.required}>*</Text></Text>
          <View style={styles.datePicker}>
            <Pressable onPress={handleDateDecrease} style={styles.dateArrow}>
              <Ionicons name="chevron-back" size={20} color={Colors.text} />
            </Pressable>
            <View style={styles.dateDisplay}>
              <Text style={styles.dateText}>{formatDate(seedingDate)}</Text>
              {seedingDate === today && <Text style={styles.dateTodayBadge}>Today</Text>}
            </View>
            <Pressable
              onPress={handleDateIncrease}
              style={[styles.dateArrow, seedingDate >= today && styles.dateArrowDisabled]}
              disabled={seedingDate >= today}
            >
              <Ionicons name="chevron-forward" size={20} color={seedingDate >= today ? Colors.textDisabled : Colors.text} />
            </Pressable>
          </View>
          <Text style={styles.dateHint}>Future dates are not allowed</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Seed brand, germination medium, special notes..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {selectedCrop && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Scheduled Milestones</Text>
            {previewHarvestDate && (
              <View style={styles.previewHarvest}>
                <Ionicons name="calendar-outline" size={14} color={Colors.success} />
                <Text style={styles.previewHarvestText}>
                  Expected harvest: <Text style={{ color: Colors.success, fontWeight: '700' }}>{formatDate(previewHarvestDate)}</Text>
                </Text>
              </View>
            )}
            {previewTasks.length === 0 ? (
              <Text style={styles.previewEmpty}>No lifecycle data available for this crop.</Text>
            ) : (
              previewTasks.map((t, i) => (
                <View key={i} style={styles.previewTaskRow}>
                  <View style={[styles.previewTaskChip, { backgroundColor: (TASK_TYPE_COLORS[t.taskType] ?? Colors.textMuted) + '26' }]}>
                    <Text style={[styles.previewTaskType, { color: TASK_TYPE_COLORS[t.taskType] ?? Colors.textMuted }]}>
                      {TASK_TYPE_LABELS[t.taskType] ?? t.taskType}
                    </Text>
                  </View>
                  <Text style={styles.previewTaskDate}>{formatDate(t.dueDate)}</Text>
                </View>
              ))
            )}
          </View>
        )}

        <Pressable
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitBtnText}>{isSubmitting ? 'Creating...' : 'Create Seed Batch'}</Text>
        </Pressable>
      </ScrollView>

      <CropPickerModal
        visible={showCropPicker}
        onSelect={setSelectedCrop}
        onClose={() => setShowCropPicker(false)}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },

  scrollView: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: Spacing.jumbo },

  formGroup: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs },
  required: { color: Colors.error },

  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.text, fontSize: FontSize.md,
  },
  textArea: { height: 90 },

  cropSelector: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md, padding: Spacing.md,
  },
  cropSelected: { flex: 1 },
  cropSelectedName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  cropSelectedMeta: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  cropPlaceholder: { color: Colors.textMuted, fontSize: FontSize.md },

  datePicker: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md, overflow: 'hidden',
  },
  dateArrow: { padding: Spacing.md },
  dateArrowDisabled: { opacity: 0.3 },
  dateDisplay: { flex: 1, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: Spacing.xs },
  dateText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  dateTodayBadge: { fontSize: FontSize.xs, color: Colors.success, fontWeight: '600', backgroundColor: Colors.successLight, paddingHorizontal: Spacing.xs, paddingVertical: 1, borderRadius: BorderRadius.full },
  dateHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xxs },

  previewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)', borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.lg,
  },
  previewTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textSecondary, marginBottom: Spacing.sm },
  previewHarvest: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.sm },
  previewHarvestText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  previewEmpty: { fontSize: FontSize.sm, color: Colors.textMuted, fontStyle: 'italic' },
  previewTaskRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xs },
  previewTaskChip: { paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.full },
  previewTaskType: { fontSize: FontSize.xs, fontWeight: '600' },
  previewTaskDate: { fontSize: FontSize.xs, color: Colors.textMuted },

  submitBtn: { backgroundColor: Colors.primary, padding: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.md },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
});

const modalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, paddingTop: Spacing.xl },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  closeBtn: { padding: Spacing.xxs },
  searchInput: {
    marginHorizontal: Spacing.md, marginBottom: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.text, fontSize: FontSize.md,
  },
  list: { padding: Spacing.md, paddingTop: Spacing.xs },
  cropRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  cropInfo: { flex: 1 },
  cropName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  cropAlt: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  systemBadge: { paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.full, marginLeft: Spacing.sm },
  systemText: { fontSize: FontSize.xs, fontWeight: '600' },
});
