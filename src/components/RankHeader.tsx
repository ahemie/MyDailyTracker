import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RankName } from '../types';
import { getProgressDetails } from '../utils/habitUtils';

interface RankHeaderProps {
  rankInfo: { name: RankName; color: string };
  streak: number;
  onOpenHistory: () => void;
}

export const RankHeader = ({ rankInfo, streak, onOpenHistory }: RankHeaderProps) => {
  const safeColor = rankInfo?.color || '#CD7F32';
  
  // Ambil data matematik untuk bar loading
  const { progress, daysLeft, nextRankName, nextThreshold } = getProgressDetails(streak);

  return (
    <View style={styles.container}>
      {/* Bahagian Atas: Info Rank */}
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.rankLabel, { color: safeColor }]}>{rankInfo.name} Tier</Text>
          <Text style={styles.streakCount}>🔥 {streak} <Text style={styles.streakLabel}>Days Streak</Text></Text>
        </View>
        <TouchableOpacity style={styles.historyBtn} onPress={onOpenHistory}>
          <Text style={{ fontSize: 20 }}>📅</Text>
        </TouchableOpacity>
      </View>

      {/* Bahagian Bawah: LOADING BAR */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBg}>
          <View 
            style={[
              styles.progressBarFill, 
              { 
                width: `${progress}%`, 
                backgroundColor: safeColor 
              }
            ]} 
          />
        </View>
        
        {/* Teks Info Bawah Bar */}
        <View style={styles.progressTextRow}>
          <Text style={styles.progressText}>
             {streak} / {nextThreshold} Days
          </Text>
          <Text style={[styles.progressText, { fontWeight: 'bold', color: safeColor }]}>
            {daysLeft === 0 ? "MAX LEVEL" : `${daysLeft} days to ${nextRankName} 🚀`}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginVertical: 10,
    elevation: 4, // Shadow untuk Android
    shadowColor: '#000', // Shadow untuk iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  rankLabel: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 5,
  },
  streakCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  streakLabel: {
    fontSize: 14,
    color: '#95A5A6',
    fontWeight: 'normal',
  },
  historyBtn: {
    backgroundColor: '#F0F2F5',
    padding: 10,
    borderRadius: 12,
  },
  // --- Style untuk Loading Bar ---
  progressContainer: {
    marginTop: 5,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: '#ECF0F1', // Warna kelabu cair (background bar)
    borderRadius: 5,
    overflow: 'hidden', // Supaya bar dalam tak terkeluar
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 11,
    color: '#7F8C8D',
  },
});