import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, Image, Modal, StatusBar, ScrollView, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Calendar } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';

// Context & Utils
import { useUser } from '../context/UserContext';
import { Task } from '../types';
import { RankHeader } from '../components/RankHeader';
import { StatsCard } from '../components/StatsCard';
import { getRankDetails, quotes } from '../utils/habitUtils';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const { userData, setUserData, deleteTask, resetForNewDay } = useUser();

  const [isHistoryVisible, setIsHistoryVisible] = useState(false);
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // State untuk Image Viewer
  const [selectedImage, setSelectedImage] = useState<{ uri: string; title: string; date: string } | null>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const rankInfo = getRankDetails(userData.streakCount);
  const currentQuote = quotes[userData.streakCount % quotes.length];

  const handleToggleTask = (task: Task) => {
    if (task.isCompleted) return;
    if (!permission?.granted) { requestPermission(); return; }
    setActiveTaskId(task.id);
    setIsCameraVisible(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) {
        const timeNow = new Date().toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit',
          second: '2-digit',
          hour12: true 
        });
        const updatedTasks = userData.tasks.map((t: Task) =>
          t.id === activeTaskId ? { ...t, isCompleted: true, photoUri: photo.uri, completedAt: timeNow } : t
        );
        setUserData({ ...userData, tasks: updatedTasks });
        setIsCameraVisible(false);
        setActiveTaskId(null);
      }
    }
  };

  const handleDeleteTask = (taskTitle: string, taskId: string) => {
    Alert.alert("Padam Task?", `Betul ke nak buang "${taskTitle}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Ya, Padam", style: "destructive", onPress: () => deleteTask(taskId) }
    ]);
  };

  const handleFinishDay = () => {
    const allDone = userData.tasks.every((t: Task) => t.isCompleted);
    if (!allDone) { Alert.alert("Sikit lagi Hakiemie!", "Siapkan semua bukti gambar dulu."); return; }
    const today = new Date().toISOString().split('T')[0];
    if (userData.lastDateCompleted === today) { Alert.alert("Settle!", "Kau dah siap untuk hari ni."); return; }

    const newStreak = userData.streakCount + 1;
    const newBestStreak = Math.max(userData.bestStreak, newStreak);
    const newTotalDone = userData.totalHabitsDone + userData.tasks.length;
    const newRank = getRankDetails(newStreak).name;

    resetForNewDay(newStreak, newBestStreak, newTotalDone, newRank, today);
    Alert.alert("Rank Up? 🔥", `Streak: ${newStreak} | Rank: ${newRank}`);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <RankHeader rankInfo={rankInfo} streak={userData.streakCount} onOpenHistory={() => setIsHistoryVisible(true)} />
        <View style={styles.quoteCard}><Text style={styles.quoteText}>"{currentQuote}"</Text><Text style={styles.quoteAuthor}>— Harvey Specter</Text></View>
        <StatsCard userData={userData} />
        <Text style={styles.sectionTitle}>Tugasan Hari Ini</Text>
        
        {userData.tasks.length === 0 ? (
          <View style={styles.emptyState}><Text style={{ fontSize: 40, marginBottom: 10 }}>📝</Text><Text style={{color: '#999'}}>Tiada tugasan aktif.</Text></View>
        ) : (
          userData.tasks.map((item: Task) => (
            <TouchableOpacity key={item.id} style={[styles.taskCard, item.isCompleted && styles.completedCard]} onPress={() => handleToggleTask(item)} onLongPress={() => handleDeleteTask(item.title, item.id)} delayLongPress={500}>
              <View style={{ flex: 1 }}>
                <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 5}}><Text style={{fontSize: 12, marginRight: 5}}>{item.type === 'daily' ? '🔄' : '🎯'}</Text><Text style={[styles.categoryText, { marginBottom: 0 }]}>{item.category}</Text></View>
                <Text style={[styles.taskTitle, item.isCompleted && { textDecorationLine: 'line-through', color: '#95A5A6' }]}>{item.isCompleted ? '✅' : '📷'} {item.title}</Text>
              </View>
              {item.photoUri && <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />}
            </TouchableOpacity>
          ))
        )}
        <TouchableOpacity style={styles.finishButton} onPress={handleFinishDay}><Text style={styles.finishButtonText}>Kunci & Selesai Hari Ini</Text></TouchableOpacity>
      </ScrollView>

      {/* --- MODAL HISTORY --- */}
      <Modal visible={isHistoryVisible} animationType="slide">
        <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>History & Memories</Text>
              <TouchableOpacity onPress={() => setIsHistoryVisible(false)}><Text style={styles.closeBtn}>Tutup</Text></TouchableOpacity>
            </View>
            <Calendar markedDates={Object.keys(userData.history).reduce((acc: any, date) => { acc[date] = { marked: true, dotColor: '#FF4500' }; return acc; }, {})} onDayPress={(day: any) => setSelectedDate(day.dateString)} theme={{ selectedDayBackgroundColor: '#007AFF', todayTextColor: '#ffffff', arrowColor: '#007AFF' }} />
            <View style={styles.historyDetail}>
              <Text style={styles.detailDateTitle}>📅 {selectedDate}</Text>
              {userData.history[selectedDate] && userData.history[selectedDate].length > 0 ? (
                <FlatList
                  data={userData.history[selectedDate]}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.historyItem}>
                      <View style={{ flex: 1 }}><Text style={{fontSize: 10, color: '#999', fontWeight: 'bold', textTransform: 'uppercase'}}>{item.category || 'General'}</Text><Text style={styles.historyText}>✅ {item.title}</Text></View>
                      {item.photoUri && (
                        <TouchableOpacity onPress={() => setSelectedImage({ 
                          uri: item.photoUri!, 
                          title: item.title,
                          date: item.completedAt ? `at ${item.completedAt}` : `on ${selectedDate}` 
                        })}>
                          <Image source={{ uri: item.photoUri }} style={styles.historyImage} />
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                />
              ) : ( <View style={{alignItems: 'center', marginTop: 50}}><Text style={{fontSize: 40}}>💤</Text><Text style={styles.noDataText}>Tiada rekod.</Text></View> )}
            </View>

            {/* --- FIX: MODAL IMAGE VIEWER DUDUK DALAM MODAL HISTORY --- */}
            <Modal visible={!!selectedImage} transparent={true} animationType="fade" onRequestClose={() => setSelectedImage(null)}>
              <View style={styles.fullScreenContainer}>
                <TouchableOpacity style={styles.closeImageBtn} onPress={() => setSelectedImage(null)}>
                  <Text style={{color: 'white', fontSize: 18, fontWeight: 'bold'}}>✕</Text>
                </TouchableOpacity>
                {selectedImage && (
                  <>
                    <Image source={{ uri: selectedImage.uri }} style={styles.fullScreenImage} resizeMode="contain" />
                    <View style={styles.islandNote}>
                      <View style={styles.islandIcon}><Text style={{fontSize: 20}}>📸</Text></View>
                      <View>
                        <Text style={styles.islandTitle}>{selectedImage.title}</Text>
                        <Text style={styles.islandDate}>Evidence captured on {selectedImage.date}</Text>
                      </View>
                    </View>
                  </>
                )}
              </View>
            </Modal>
        </View>
      </Modal>

      {/* Modal Camera */}
      <Modal visible={isCameraVisible} transparent={false}>
         <CameraView style={{ flex: 1 }} ref={cameraRef}>
            <View style={styles.cameraUI}><TouchableOpacity style={styles.captureBtn} onPress={takePicture}><View style={styles.captureBtnInner} /></TouchableOpacity><TouchableOpacity onPress={() => setIsCameraVisible(false)}><Text style={{ color: 'white', marginTop: 20 }}>Batal</Text></TouchableOpacity></View>
         </CameraView>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingHorizontal: 20 },
  quoteCard: { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 20, marginVertical: 15, borderLeftWidth: 5, borderLeftColor: '#007AFF' },
  quoteText: { color: '#FFF', fontStyle: 'italic', fontSize: 13, lineHeight: 20 },
  quoteAuthor: { color: '#007AFF', textAlign: 'right', fontWeight: 'bold', marginTop: 5, fontSize: 11 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, marginTop: 10 },
  taskCard: { backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  completedCard: { backgroundColor: '#E8F5E9' },
  taskTitle: { fontSize: 15, fontWeight: '700' },
  categoryText: { fontSize: 11, color: '#0984E3', fontWeight: 'bold' },
  thumbnail: { width: 50, height: 50, borderRadius: 10 },
  finishButton: { backgroundColor: '#007AFF', padding: 20, borderRadius: 20, alignItems: 'center', marginBottom: 30, marginTop: 10 },
  finishButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  emptyState: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  modalContainer: { flex: 1, backgroundColor: '#FFF', paddingTop: 50 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold' },
  closeBtn: { color: '#007AFF', fontSize: 16 },
  historyDetail: { flex: 1, padding: 20, backgroundColor: '#F8F9FA' },
  detailDateTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  historyItem: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center', shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  historyText: { fontSize: 16, color: '#333', fontWeight: '500' },
  historyImage: { width: 60, height: 60, borderRadius: 10, marginLeft: 10, backgroundColor: '#EEE' },
  noDataText: { textAlign: 'center', marginTop: 10, color: '#999' },
  cameraUI: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 50 },
  captureBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureBtnInner: { width: 55, height: 55, borderRadius: 27.5, backgroundColor: 'white' },

  // IMAGE VIEWER STYLES
  fullScreenContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
  fullScreenImage: { width: width, height: height * 0.7 },
  closeImageBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(255,255,255,0.2)', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  islandNote: { position: 'absolute', bottom: 50, width: '85%', backgroundColor: 'rgba(30, 30, 30, 0.9)', borderRadius: 35, paddingVertical: 15, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 10 },
  islandIcon: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#333', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  islandTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  islandDate: { color: '#AAA', fontSize: 12 },
});