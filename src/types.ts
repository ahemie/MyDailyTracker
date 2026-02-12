export type Category = 'Study' | 'Lari' | 'Gym' | 'E-Sport';
export type RankName = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master';
export type TaskType = 'daily' | 'one-time'; 

export interface UserData {
  streakCount: number;
  bestStreak: number;
  totalHabitsDone: number;
  lastDateCompleted: string | null;
  tasks: Task[];
  history: { [date: string]: Task[] };
  rank: RankName;
}

export interface Task {
  id: string;
  title: string;
  category: string;
  isCompleted: boolean;
  photoUri?: string;
  type: TaskType;
  completedAt?: string;
}

export interface UserData {
  streakCount: number;
  bestStreak: number;       
  totalHabitsDone: number;  
  lastDateCompleted: string | null;
  tasks: Task[];
  history: { [date: string]: Task[] };
  rank: RankName;
}