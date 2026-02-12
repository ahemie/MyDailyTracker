import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useUser } from '../context/UserContext';
import { TaskType } from '../types';

// Senarai kategori tetap untuk data yang bersih
const CATEGORIES = ["Study", "Fitness", "E-Sport", "Personal", "Work"];

export default function AddTaskScreen({ navigation }: any) {
  const { addTask } = useUser();

  const [title, setTitle] = useState('');
  // Default kategori adalah yang pertama dalam list (Study)
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [type, setType] = useState<TaskType>('daily');

  const handleCreate = () => {
    if (!title.trim()) {
      Alert.alert("Ehem...", "Nama task tak boleh kosong bro!");
      return;
    }
    // Hantar data ke Context
    addTask(title, category, type);
    
    Alert.alert("Berjaya!", "Task baru dah masuk list.");
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Tambah Misi Baru</Text>

        {/* INPUT 1: NAMA TASK */}
        <Text style={styles.label}>Nama Task</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Contoh: Siapkan Laporan FYP" 
          value={title}
          onChangeText={setTitle}
        />

        {/* INPUT 2: PILIHAN KATEGORI (CHIPS) - BARU! */}
        <Text style={styles.label}>Kategori</Text>
        <View style={styles.chipContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[
                styles.chip, 
                category === cat && styles.activeChip // Style kalau dipilih
              ]} 
              onPress={() => setCategory(cat)}
            >
              <Text style={[
                styles.chipText, 
                category === cat && styles.activeChipText // Text warna putih kalau dipilih
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* INPUT 3: JENIS RUTIN */}
        <Text style={styles.label}>Jenis Rutin</Text>
        <View style={styles.typeContainer}>
          {/* BUTTON HARIAN */}
          <TouchableOpacity 
            style={[
              styles.typeBtn, 
              type === 'daily' && { backgroundColor: '#3498DB', borderColor: 'transparent', elevation: 3 }
            ]} 
            onPress={() => setType('daily')}
          >
            <Text style={[styles.typeText, type === 'daily' && { color: '#FFF' }]}>🔄 Harian</Text>
            <Text style={styles.subText}>{type === 'daily' && "(Reset setiap hari)"}</Text>
          </TouchableOpacity>

          {/* BUTTON ONE-TIME */}
          <TouchableOpacity 
            style={[
              styles.typeBtn, 
              type === 'one-time' && { backgroundColor: '#9B59B6', borderColor: 'transparent', elevation: 3 }
            ]} 
            onPress={() => setType('one-time')}
          >
            <Text style={[styles.typeText, type === 'one-time' && { color: '#FFF' }]}>🎯 Sekali Jalan</Text>
            <Text style={styles.subText}>{type === 'one-time' && "(Hilang lepas siap)"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
          <Text style={styles.btnText}>SIMPAN TASK</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 25, backgroundColor: '#F8F9FA' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 25, color: '#2C3E50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 10, color: '#34495E' },
  
  input: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#E0E0E0', fontSize: 16 },

  // --- STYLES BARU UNTUK CHIPS KATEGORI ---
  chipContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', // Supaya button turun bawah kalau tak muat
    gap: 10, 
    marginBottom: 25 
  },
  chip: { 
    paddingVertical: 10, 
    paddingHorizontal: 20, 
    borderRadius: 25, 
    backgroundColor: '#FFF', 
    borderWidth: 1, 
    borderColor: '#BDC3C7' 
  },
  activeChip: { 
    backgroundColor: '#2C3E50', // Warna gelap bila dipilih
    borderColor: '#2C3E50' 
  },
  chipText: { 
    color: '#7F8C8D', 
    fontWeight: '600' 
  },
  activeChipText: { 
    color: '#FFF' // Text putih bila dipilih
  },
  // ----------------------------------------

  typeContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  typeBtn: { flex: 0.48, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#BDC3C7', alignItems: 'center', backgroundColor: '#FFF' },
  typeText: { fontWeight: 'bold', fontSize: 14, color: '#7F8C8D' },
  subText: { fontSize: 10, color: '#EEE', marginTop: 2 },
  createBtn: { backgroundColor: '#2C3E50', padding: 18, borderRadius: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 }
});