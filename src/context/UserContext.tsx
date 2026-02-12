import React, { createContext, useState, useEffect, ReactNode, useMemo, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserData, Task, TaskType, RankName } from '../types';

const defaultData: UserData = {
  streakCount: 0,
  bestStreak: 0,
  totalHabitsDone: 0,
  lastDateCompleted: null,
  tasks: [],
  history: {},
  rank: 'Bronze',
};

interface UserContextType {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  addTask: (title: string, category: string, type: TaskType) => void;
  deleteTask: (id: string) => void;
  resetForNewDay: (newStreak: number, newBest: number, newTotal: number, newRank: RankName, today: string) => void;
}

const UserContext = createContext<UserContextType | null>(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [userData, setUserData] = useState<UserData>(defaultData);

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

  const addTask = (title: string, category: string, type: TaskType) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      category: category || 'General',
      isCompleted: false,
      type,
    };
    setUserData(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
  };

  const deleteTask = (id: string) => {
    setUserData(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  const resetForNewDay = (newStreak: number, newBest: number, newTotal: number, newRank: RankName, today: string) => {
    setUserData(prev => {
      const nextDayTasks = prev.tasks.filter(t => {
        if (t.type === 'daily') return true;
        if (t.type === 'one-time' && !t.isCompleted) return true;
        return false; 
      }).map(t => ({ ...t, isCompleted: false, photoUri: undefined }));

      return {
        ...prev,
        streakCount: newStreak,
        bestStreak: newBest,
        totalHabitsDone: newTotal,
        rank: newRank,
        lastDateCompleted: today,
        history: { ...prev.history, [today]: [...prev.tasks] },
        tasks: nextDayTasks 
      };
    });
  };

  const contextValue = useMemo(() => ({
    userData, setUserData, addTask, deleteTask, resetForNewDay
  }), [userData]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};

// --- INI PENYELESAIAN UTAMA DIA ---
// Kita export satu hook khas yang "Safety First"
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser mesti digunakan dalam UserProvider!");
  }
  return context;
};