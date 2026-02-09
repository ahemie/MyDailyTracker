// components/StatsCard.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const StatsCard = ({ bestStreak, perfectDays, totalDone }) => (
  <View style={styles.statsRow}>
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{bestStreak}</Text>
      <Text style={styles.statLabel}>Best Streak</Text>
    </View>
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{perfectDays}</Text>
      <Text style={styles.statLabel}>Perfect Days</Text>
    </View>
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{totalDone}</Text>
      <Text style={styles.statLabel}>Total Done</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: '#FFF', padding: 15, borderRadius: 20, alignItems: 'center', width: '31%', elevation: 2 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  statLabel: { fontSize: 10, color: '#666', fontWeight: '600', textTransform: 'uppercase', marginTop: 4 },
});