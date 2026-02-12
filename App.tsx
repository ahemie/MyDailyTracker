import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from './src/context/UserContext';

import HomeScreen from './src/screens/HomeScreen';
import AddTaskScreen from './src/screens/AddTaskScreen';
import SettingsScreen from './src/screens/SettingsScreen'; 

const Tab = createBottomTabNavigator();

// --- KITA PINDAHKAN LOGIK ICON KE SINI (LUAR COMPONENT APP) ---
const getTabBarIcon = (routeName: string) => {
  let iconName = '❓';
  if (routeName === 'Dashboard') iconName = '🏠';
  else if (routeName === 'Tambah Task') iconName = '➕';
  else if (routeName === 'Settings') iconName = '⚙️';
  
  return <Text style={{ fontSize: 24 }}>{iconName}</Text>;
};

export default function App() {
  return (
    <SafeAreaProvider>
      <UserProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarStyle: {
                backgroundColor: '#FFF',
                borderTopWidth: 0,
                elevation: 10,
                height: 65,
                paddingBottom: 10,
                paddingTop: 10
              },
              tabBarActiveTintColor: '#007AFF',
              tabBarInactiveTintColor: '#BDC3C7',
              tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' },
              // Panggil fungsi luar tadi
              tabBarIcon: () => getTabBarIcon(route.name),
            })}
          >
            <Tab.Screen name="Dashboard" component={HomeScreen} options={{ tabBarLabel: 'Utama' }} />
            <Tab.Screen name="Tambah Task" component={AddTaskScreen} options={{ tabBarLabel: 'Tambah' }} />
            <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Tetapan' }} />
          </Tab.Navigator>
        </NavigationContainer>
      </UserProvider>
    </SafeAreaProvider>
  );
}