import { RankName } from '../types';

// Kita senaraikan semua pangkat dan syarat kelayakan
export const RANKS = [
  { name: 'Bronze' as RankName, threshold: 0, color: '#CD7F32' },
  { name: 'Silver' as RankName, threshold: 7, color: '#7F8C8D' },
  { name: 'Gold' as RankName, threshold: 14, color: '#F1C40F' },
  { name: 'Platinum' as RankName, threshold: 30, color: '#1ABC9C' },
  { name: 'Diamond' as RankName, threshold: 60, color: '#3498DB' },
  { name: 'Master' as RankName, threshold: 100, color: '#9B59B6' }
];

export const getRankDetails = (streak: number) => {
  // Cari pangkat semasa (reverse supaya jumpa yang paling tinggi dulu)
  const currentRank = [...RANKS].reverse().find(r => streak >= r.threshold) || RANKS[0];
  return { name: currentRank.name, color: currentRank.color };
};

// --- FUNGSI BARU: Kira Progress Bar ---
export const getProgressDetails = (streak: number) => {
  // 1. Cari Index Pangkat Sekarang
  const currentIndex = [...RANKS].reverse().findIndex(r => streak >= r.threshold);
  // Sebab kita reverse tadi, index sebenar kena kira balik
  const realIndex = RANKS.length - 1 - currentIndex;

  const currentRank = RANKS[realIndex];
  const nextRank = RANKS[realIndex + 1];

  // Kalau dah Level Paling Atas (Master)
  if (!nextRank) {
    return {
      progress: 100,
      daysLeft: 0,
      nextRankName: 'Max Level',
      currentThreshold: 100,
      nextThreshold: 100
    };
  }

  // 2. Kira Peratusan
  // Contoh: Streak 10. Silver (7) -> Gold (14).
  // Perjalanan: 10 - 7 = 3 hari lepas.
  // Jarak Total: 14 - 7 = 7 hari.
  // Peratus: (3 / 7) * 100 = 42%
  const totalDistance = nextRank.threshold - currentRank.threshold;
  const distanceCovered = streak - currentRank.threshold;
  const progress = (distanceCovered / totalDistance) * 100;
  
  const daysLeft = nextRank.threshold - streak;

  return {
    progress: Math.min(Math.max(progress, 5), 100), // Min 5% supaya bar nampak sikit
    daysLeft,
    nextRankName: nextRank.name,
    currentThreshold: currentRank.threshold,
    nextThreshold: nextRank.threshold
  };
};

export const quotes = [
  "Don't play the odds, play the man.",
  "Winners don't make excuses.",
  "Work until you no longer have to introduce yourself.",
  "Success isn't about luck, it's about consistency."
];