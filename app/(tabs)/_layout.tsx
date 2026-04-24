import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IoniconsName, activeName: IoniconsName) {
  return ({ color, size, focused }: { color: string; size: number; focused: boolean }) => (
    <Ionicons name={focused ? activeName : name} size={size} color={color} />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderTopWidth: 0,
          bottom: insets.bottom + 12,
          left: 20,
          right: 20,
          borderRadius: 28,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.10,
          shadowRadius: 24,
          elevation: 16,
          borderWidth: 1,
          borderColor: 'rgba(0,0,0,0.05)',
        },
        tabBarActiveTintColor: colors.electricMint,
        tabBarInactiveTintColor: '#BBBBBB',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: -2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: 'ちりつも',
          tabBarIcon: tabIcon('home-outline', 'home'),
        }}
      />
      <Tabs.Screen
        name="mochi"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          tabBarLabel: 'カレンダー',
          tabBarIcon: tabIcon('calendar-outline', 'calendar'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: 'プロフ',
          tabBarIcon: tabIcon('person-outline', 'person'),
        }}
      />
      <Tabs.Screen name="ranking" options={{ href: null }} />
    </Tabs>
  );
}
