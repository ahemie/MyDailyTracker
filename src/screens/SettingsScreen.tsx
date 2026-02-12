import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from '../context/UserContext';

export default function SettingsScreen() {
  const { userData, setUserData, deleteTask } = useUser();

  // Fungsi: Padam Satu Task
  const handleDelete = (id: string, title: string) => {
    Alert.alert("Padam?", `Nak buang "${title}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Ya, Padam", style: "destructive", onPress: () => deleteTask(id) }
    ]);
  };

  // FIX S2486 & S6544: Asingkan logik async
  const performHardReset = async () => {
    try {
      await AsyncStorage.removeItem('@hakiemie_tracker_v3');
      
      setUserData({
        streakCount: 0,
        bestStreak: 0,
        totalHabitsDone: 0,
        lastDateCompleted: null,
        tasks: [],
        history: {},
        rank: 'Bronze'
      });
      
      Alert.alert("Selesai", "Semua data telah dipadam. Selamat bermula baru!");
    } catch (error) {
      // FIX S2486: Kita mesti 'guna' variable error ni (log ke console)
      console.error("Gagal melakukan Hard Reset:", error);
      Alert.alert("Error", "Gagal memadam data. Sila cuba lagi.");
    }
  };

  // Fungsi: Hard Reset Wrapper
  const handleHardReset = () => {
    Alert.alert(
      "AMARAN KERAS ⚠️", 
      "Semua rekod streak, history, dan task akan hilang selama-lamanya. Confirm?", 
      [
        { text: "Tak Jadi", style: "cancel" },
        { 
          text: "RESET SEMUA", 
          style: "destructive", 
          // FIX S6544: Bungkus dalam function biasa () => { ... }
          // Jangan letak 'performHardReset' bogel macam tu
          onPress: () => { performHardReset(); } 
        }
      ]
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <Text style={styles.header}>Control Room ⚙️</Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        {/* SECTION 1: TASK MANAGER */}
        <Text style={styles.sectionTitle}>Pengurusan Task ({userData.tasks.length})</Text>
        <View style={styles.card}>
          {userData.tasks.length === 0 ? (
            <Text style={styles.emptyText}>Tiada task aktif.</Text>
          ) : (
            userData.tasks.map((task) => (
              <View key={task.id} style={styles.row}>
                <View style={{flex: 1}}>
                  <Text style={styles.taskText}>{task.title}</Text>
                  <Text style={styles.subText}>
                    {task.category} • {task.type === 'daily' ? '🔄 Harian' : '🎯 One-time'}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(task.id, task.title)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* SECTION 2: APP INFO */}
        <Text style={styles.sectionTitle}>Info User</Text>
        <View style={styles.card}>
            <View style={styles.infoRow}>
                <Text>Current Rank</Text>
                <Text style={{fontWeight: 'bold', color: '#007AFF'}}>{userData.rank}</Text>
            </View>
            <View style={styles.infoRow}>
                <Text>Current Streak</Text>
                <Text style={{fontWeight: 'bold'}}>{userData.streakCount} Days</Text>
            </View>
            <View style={styles.infoRow}>
                <Text>Total Completed</Text>
                <Text style={{fontWeight: 'bold'}}>{userData.totalHabitsDone} times</Text>
            </View>
        </View>

        {/* SECTION 3: DANGER ZONE */}
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <TouchableOpacity style={styles.dangerBtn} onPress={handleHardReset}>
          <Text style={styles.dangerText}>HARD RESET DATA</Text>
        </TouchableOpacity>
        <Text style={styles.warningText}>*Ini akan memadam semua history dan streak.</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingHorizontal: 20 },
  header: { fontSize: 28, fontWeight: '900', color: '#2C3E50', marginBottom: 20, marginTop: 10 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#7F8C8D', marginBottom: 10, marginTop: 10, textTransform: 'uppercase' },
  card: { backgroundColor: '#FFF', borderRadius: 15, padding: 15, elevation: 2, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  taskText: { fontSize: 16, fontWeight: '600', color: '#333' },
  subText: { fontSize: 12, color: '#999' },
  deleteBtn: { backgroundColor: '#FFEBEE', padding: 8, borderRadius: 8 },
  deleteText: { fontSize: 16 },
  emptyText: { textAlign: 'center', color: '#BBB', fontStyle: 'italic', padding: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F9F9F9' },
  dangerBtn: { backgroundColor: '#FF3B30', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  dangerText: { color: '#FFF', fontWeight: 'bold' },
  warningText: { color: '#999', fontSize: 10, textAlign: 'center', marginTop: 5 }
});