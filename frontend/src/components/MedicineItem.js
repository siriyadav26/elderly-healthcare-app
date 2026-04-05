import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Alert } from 'react-native';
import { medicineAPI } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function MedicineItem({ medicine, onEdit, onDelete, onRefresh, theme, fontSize }) {
  const [taken, setTaken] = useState(medicine.takenToday || false);

  const handleToggleTaken = async () => {
    try {
      await medicineAPI.markTaken(medicine._id);
      setTaken(true);
      Alert.alert('Success', `Medicine "${medicine.name}" marked as taken`);
      onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: theme.text, fontSize: fontSize + 2 }]}>
          💊 {medicine.name}
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(medicine)} style={styles.iconButton}>
            <Ionicons name="pencil" size={22} color={theme.secondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(medicine._id)} style={styles.iconButton}>
            <Ionicons name="trash" size={22} color={theme.accent} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.dosage, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
        Dosage: {medicine.dosage}
      </Text>
      <Text style={[styles.time, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
        Time: {medicine.time} • Days: {medicine.days.join(', ')}
      </Text>

      <View style={styles.takenRow}>
        <Text style={[styles.takenLabel, { color: theme.text, fontSize }]}>
          {taken ? '✓ Taken Today' : 'Not Taken Yet'}
        </Text>
        {!taken && (
          <TouchableOpacity
            style={[styles.takenButton, { backgroundColor: theme.secondary }]}
            onPress={handleToggleTaken}
          >
            <Text style={[styles.takenButtonText, { color: theme.background, fontSize: fontSize - 2 }]}>
              Mark as Taken
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  name: { fontWeight: 'bold', flex: 1 },
  actions: { flexDirection: 'row' },
  iconButton: { marginLeft: 12 },
  dosage: { marginBottom: 4 },
  time: { marginBottom: 12 },
  takenRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  takenLabel: { fontWeight: '500' },
  takenButton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  takenButtonText: { fontWeight: 'bold' },
});