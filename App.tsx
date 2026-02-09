import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, Image, Modal, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Calendar } from 'react-native-calendars';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import Komponen & Utils yang telah diasingkan
import { UserData, Task } from './types';
import { getRankDetails, quotes } from './utils/habitUtils';
import { RankHeader } from './components/RankHeader';
import { StatsCard } from './components/StatsCard';

export default function App() {
  const [userData, setUserData] = useState<UserData>({
    streakCount: 0,
    bestStreak: 0,
    totalHabitsDone: 0,
    lastDateCompleted: null,
    tasks: [
      { id: '1', title: 'Study SE / Course Management', category: 'Study', isCompleted: false },
      { id: '2', title: 'Lari (Maintain 56kg)', category: 'Lari', isCompleted: false },
      { id: '3', title: 'Gym (No Cheat!)', category: 'Gym', isCompleted: false },
      { id: '4', title: 'UESC Management', category: 'E-Sport', isCompleted: false },
    ],
    history: {},
    rank: 'Silver I',
  });

  const [isHistoryVisible, setIsHistoryVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  // Ambil Rank & Quote secara dinamik
  const rankInfo = getRankDetails(userData.streakCount);
  const currentQuote = quotes[userData.streakCount % quotes.length];

  useEffect(() => {
    const loadData = async () => {
      const savedData = await AsyncStorage.getItem('@hakiemie_tracker_v3');
      if (savedData) setUserData(JSON.parse(savedData));
    };
    loadData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('@hakiemie_tracker_v3', JSON.stringify(userData));
  }, [userData]);

  const handleToggleTask = (task: Task) => { // Tambah : Task
    if (task.isCompleted) return;
    if (!permission?.granted) { requestPermission(); return; }
    setActiveTaskId(task.id);
    setIsCameraVisible(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) {
        const updatedTasks = userData.tasks.map(t =>
          t.id === activeTaskId ? { ...t, isCompleted: true, photoUri: photo.uri } : t
        );
        setUserData({ ...userData, tasks: updatedTasks });
        setIsCameraVisible(false);
        setActiveTaskId(null);
      }
    }
  };

  const handleFinishDay = () => {
    const allDone = userData.tasks.every((t: Task) => t.isCompleted); // Tambah : Task
    if (!allDone) { 
      Alert.alert("Sikit lagi Hakiemie!", "Siapkan semua bukti gambar dulu."); 
      return; 
    }

    const today = new Date().toISOString().split('T')[0];
    if (userData.lastDateCompleted === today) {
      Alert.alert("Settle!", "Kau dah siap untuk hari ni.");
      return;
    }

    const newStreak = userData.streakCount + 1;
    const newBestStreak = Math.max(userData.bestStreak, newStreak);
    const newTotalDone = userData.totalHabitsDone + userData.tasks.length;
    const newRank = getRankDetails(newStreak).name;

    setUserData((prev: UserData) => ({ // Tambah : UserData
      ...prev,
      streakCount: newStreak,
      bestStreak: newBestStreak,
      totalHabitsDone: newTotalDone,
      rank: newRank,
      lastDateCompleted: today,
      history: { ...prev.history, [today]: [...prev.tasks] },
      tasks: prev.tasks.map(t => ({ ...t, isCompleted: false, photoUri: undefined }))
    }));

    Alert.alert("Rank Up? 🔥", `Streak: ${newStreak} | Rank: ${newRank}`);
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        
        {/* Header Komponen */}
        <RankHeader 
          rankInfo={rankInfo} 
          streak={userData.streakCount} 
          onOpenHistory={() => setIsHistoryVisible(true)} 
        />

        {/* Harvey Specter Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"{currentQuote}"</Text>
          <Text style={styles.quoteAuthor}>— Harvey Specter</Text>
        </View>

        {/* Statistik Komponen */}
        <StatsCard bestStreak={userData.bestStreak} perfectDays={userData.totalHabitsDone} totalDone={userData.tasks.length} />

        <Text style={styles.sectionTitle}>Tugasan Hari Ini</Text>
        
        <FlatList
          data={userData.tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.taskCard, item.isCompleted && styles.completedCard]} 
              onPress={() => handleToggleTask(item)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.taskTitle}>{item.isCompleted ? '✅' : '📷'} {item.title}</Text>
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
              {item.photoUri && <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />}
            </TouchableOpacity>
          )}
        />

        <TouchableOpacity style={styles.finishButton} onPress={handleFinishDay}>
          <Text style={styles.finishButtonText}>Kunci & Selesai Hari Ini</Text>
        </TouchableOpacity>

        {/* Modals Sejarah & Kamera tetap sama... */}
        <Modal visible={isHistoryVisible} animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>History & Memories</Text>
              <TouchableOpacity onPress={() => setIsHistoryVisible(false)}>
                <Text style={styles.closeBtn}>Tutup</Text>
              </TouchableOpacity>
            </View>
            <Calendar
              markedDates={Object.keys(userData.history).reduce((acc, date) => {
                acc[date] = { marked: true, dotColor: '#FF4500' };
                return acc;
              }, {} as any)}
              onDayPress={(day: any) => setSelectedDate(day.dateString)}
            />
            <View style={styles.historyDetail}>
              <Text style={styles.detailDateTitle}>{selectedDate}</Text>
              {userData.history[selectedDate] ? (
                <FlatList
                  data={userData.history[selectedDate]}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.historyItem}>
                      <Text style={{ flex: 1 }}>✅ {item.title}</Text>
                      {item.photoUri && <Image source={{ uri: item.photoUri }} style={styles.historyImage} />}
                    </View>
                  )}
                />
              ) : (
                <Text style={styles.noDataText}>Tiada rekod. Jangan malas Hakiemie! 😜</Text>
              )}
            </View>
          </View>
        </Modal>

        <Modal visible={isCameraVisible} transparent={false}>
           <CameraView style={{ flex: 1 }} ref={cameraRef}>
              <View style={styles.cameraUI}>
                  <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
                      <View style={styles.captureBtnInner} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setIsCameraVisible(false)}>
                      <Text style={{ color: 'white', marginTop: 20 }}>Batal</Text>
                  </TouchableOpacity>
              </View>
           </CameraView>
        </Modal>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingHorizontal: 20 },
  quoteCard: { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 20, marginVertical: 15, borderLeftWidth: 5, borderLeftColor: '#007AFF' },
  quoteText: { color: '#FFF', fontStyle: 'italic', fontSize: 13, lineHeight: 20 },
  quoteAuthor: { color: '#007AFF', textAlign: 'right', fontWeight: 'bold', marginTop: 5, fontSize: 11 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  taskCard: { backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  completedCard: { backgroundColor: '#E8F5E9' },
  taskTitle: { fontSize: 15, fontWeight: '700' },
  categoryText: { fontSize: 11, color: '#0984E3', fontWeight: 'bold' },
  thumbnail: { width: 50, height: 50, borderRadius: 10 },
  finishButton: { backgroundColor: '#007AFF', padding: 20, borderRadius: 20, alignItems: 'center', marginBottom: 30 },
  finishButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  modalContainer: { flex: 1, backgroundColor: '#FFF', paddingTop: 50 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold' },
  closeBtn: { color: '#007AFF', fontSize: 16 },
  historyDetail: { flex: 1, padding: 20, backgroundColor: '#F8F9FA' },
  detailDateTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  historyItem: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  historyImage: { width: 60, height: 60, borderRadius: 10, marginLeft: 10 },
  noDataText: { textAlign: 'center', marginTop: 50, color: '#999' },
  cameraUI: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 50 },
  captureBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureBtnInner: { width: 55, height: 55, borderRadius: 27.5, backgroundColor: 'white' }
});