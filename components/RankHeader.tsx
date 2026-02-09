import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RankName } from './types';

interface RankHeaderProps {
  rankInfo: { name: RankName; color: string };
  streak: number;
  onOpenHistory: () => void;
}

export const RankHeader = ({ rankInfo, streak, onOpenHistory }: RankHeaderProps) => {
  const safeColor = rankInfo?.color || '#CD7F32';
  const safeName = rankInfo?.name || 'Bronze';

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFF' }}>
      <View style={[styles.header, { borderLeftWidth: 10, borderLeftColor: safeColor }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.rankLabel, { color: safeColor }]}>{safeName} Tier</Text>
          <View style={styles.streakRow}>
            <Text style={styles.streakText}>🔥 {streak}</Text>
            <Text style={styles.subText}>Day Streak</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.historyBtn} onPress={onOpenHistory}>
          <Text style={{ fontSize: 22 }}>📅</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    borderRadius: 15, 
    elevation: 5, 
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  rankLabel: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  streakRow: { flexDirection: 'row', alignItems: 'baseline' },
  streakText: { fontSize: 38, fontWeight: 'bold', color: '#2C3E50', marginRight: 5 },
  subText: { fontSize: 12, color: '#7F8C8D', fontWeight: '600' },
  historyBtn: { backgroundColor: '#F8F9FA', padding: 12, borderRadius: 50 },
});