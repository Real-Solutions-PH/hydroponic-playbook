import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { GradientBackground } from '../../components/GradientBackground';
import { useSetup, useSetupMutations } from '../../hooks/useSetups';
import type { SetupType } from '../../types/data';

const SETUP_TYPES: SetupType[] = ['NFT', 'DFT', 'Dutch Bucket', 'Kratky', 'Aeroponics', 'Wick'];

export default function EditSetupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { setup, loading } = useSetup(id);
  const { updateSetup } = useSetupMutations();

  const [name, setName] = useState('');
  const [type, setType] = useState<SetupType>('NFT');
  const [capacity, setCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [waterVolume, setWaterVolume] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (setup) {
      setName(setup.name);
      setType(setup.type);
      setCapacity(setup.capacity.toString());
      setLocation(setup.location || '');
      setWaterVolume(setup.waterVolume || '');
      setNotes(setup.notes || '');
    }
  }, [setup]);

  const handleSubmit = async () => {
    if (!name.trim()) return Alert.alert('Validation Error', 'Setup name is required.');
    if (!capacity.trim() || isNaN(Number(capacity))) return Alert.alert('Validation Error', 'Valid capacity is required.');
    
    setIsSubmitting(true);
    try {
      await updateSetup(id!, {
        name: name.trim(),
        type,
        capacity: parseInt(capacity, 10),
        location: location.trim(),
        waterVolume: waterVolume.trim(),
        notes: notes.trim(),
      });
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to update setup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
           <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      </GradientBackground>
    );
  }

  if (!setup) {
    return (
      <GradientBackground>
        <View style={styles.loadingContainer}>
           <Text style={{ color: Colors.text }}>Setup not found.</Text>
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
        <Text style={styles.headerTitle}>Edit Setup</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Setup Name <Text style={styles.required}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Balcony NFT System"
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>System Type <Text style={styles.required}>*</Text></Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeSelector}>
            {SETUP_TYPES.map((t) => (
              <Pressable
                key={t}
                style={[styles.typeChip, type === t && styles.typeChipActive]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>{t}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Capacity (Plants) <Text style={styles.required}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 36"
            placeholderTextColor={Colors.textMuted}
            keyboardType="number-pad"
            value={capacity}
            onChangeText={setCapacity}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Greenhouse A"
            placeholderTextColor={Colors.textMuted}
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Water Volume</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 50L Reservoir"
            placeholderTextColor={Colors.textMuted}
            value={waterVolume}
            onChangeText={setWaterVolume}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any additional details..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        <Pressable
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitBtnText}>{isSubmitting ? 'Saving...' : 'Save Changes'}</Text>
        </Pressable>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  backBtn: { padding: Spacing.xxs },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },
  
  scrollView: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: Spacing.jumbo },
  
  formGroup: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs },
  required: { color: Colors.error },
  
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: FontSize.md,
  },
  textArea: { height: 100 },
  
  typeSelector: { flexDirection: 'row', gap: Spacing.sm, paddingRight: Spacing.lg },
  typeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  typeChipTextActive: { color: '#fff', fontWeight: 'bold' },
  
  submitBtn: {
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
});
