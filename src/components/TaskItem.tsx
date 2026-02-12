import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Task } from '../types';

interface TaskItemProps {
  task: Task;
  history: { [date: string]: Task[] };
  onPress: () => void;
}

export const TaskItem = ({ task, history, onPress }: TaskItemProps) => {
  // Kira total berapa kali task ini disiapkan dalam sejarah
  const totalCompleted = Object.values(history)
    .flat()
    .filter(hTask => hTask.title === task.title && hTask.isCompleted).length;

  const totalDays = Object.keys(history).length;
  const successRate = totalDays > 0 ? Math.round((totalCompleted / totalDays) * 100) : 0;

  return (
    <TouchableOpacity 
      style={[styles.card, task.isCompleted && styles.completedCard]} 
      onPress={onPress}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text style={styles.taskTitle}>{task.isCompleted ? '✅' : '📷'} {task.title}</Text>
          <Text style={styles.percentageText}>{successRate}% Success</Text>
        </View>
        
        {/* Progress Bar Kecil untuk setiap task */}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${successRate}%` }]} />
        </View>
        
        <Text style={styles.categoryText}>{task.category} • Total: {totalCompleted}x Done</Text>
      </View>
      
      {task.photoUri && <Image source={{ uri: task.photoUri }} style={styles.thumbnail} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  completedCard: { backgroundColor: '#E8F5E9' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  taskTitle: { fontSize: 15, fontWeight: '700', color: '#2D3436' },
  percentageText: { fontSize: 12, fontWeight: 'bold', color: '#007AFF' },
  progressBarBg: { height: 6, backgroundColor: '#E0E0E0', borderRadius: 3, marginBottom: 8, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#007AFF' },
  categoryText: { fontSize: 11, color: '#636E72', fontWeight: '600', textTransform: 'uppercase' },
  thumbnail: { width: 50, height: 50, borderRadius: 10, marginLeft: 10 }
});