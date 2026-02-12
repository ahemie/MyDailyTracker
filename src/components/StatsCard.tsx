import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { UserData } from '../types';

// Kita ubah sini supaya dia terima satu object besar 'userData'
interface StatsCardProps {
  userData: UserData;
}

export const StatsCard = ({ userData }: StatsCardProps) => {
  // Kita kira 'Perfect Days' terus dari history
  const perfectDays = Object.keys(userData.history).length;

  return (
    <View style={styles.container}>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{userData.bestStreak}</Text>
        <Text style={styles.statLabel}>Best Streak</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{perfectDays}</Text>
        <Text style={styles.statLabel}>Perfect Days</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{userData.totalHabitsDone}</Text>
        <Text style={styles.statLabel}>Total Done</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginVertical: 15 
  },
  statBox: { 
    backgroundColor: '#FFF', 
    padding: 15, 
    borderRadius: 20, 
    alignItems: 'center', 
    width: '31%', 
    elevation: 2 
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  statLabel: { fontSize: 10, color: '#666', fontWeight: '600', textTransform: 'uppercase', marginTop: 4 },
});