import { RankName } from '../types';

export const getRankDetails = (streak: number) => {
  if (streak >= 50) return { name: 'Master' as RankName, color: '#9B59B6' };     // Purple
  if (streak >= 30) return { name: 'Diamond' as RankName, color: '#3498DB' };    // Bright Blue
  if (streak >= 21) return { name: 'Platinum' as RankName, color: '#1ABC9C' };   // Teal
  if (streak >= 14) return { name: 'Gold' as RankName, color: '#F1C40F' };       // Gold
  if (streak >= 7) return { name: 'Silver' as RankName, color: '#95A5A6' };      // Silver/Grey
  return { name: 'Bronze' as RankName, color: '#CD7F32' };                      // Bronze
};

export const quotes = [
  "Don't play the odds, play the man.",
  "Winners don't make excuses.",
  "Work until you no longer have to introduce yourself.",
  "Success isn't about luck, it's about consistency."
];