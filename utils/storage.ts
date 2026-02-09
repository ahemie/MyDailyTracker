import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserData } from './types';

const STORAGE_KEY = '@my_daily_tracker_data';

export const saveUserData = async (data: UserData) => {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Gagal simpan data!", e);
  }
};

export const loadUserData = async (): Promise<UserData | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error("Gagal ambil data!", e);
    return null;
  }
};