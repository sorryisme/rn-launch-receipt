import {Tabs} from 'expo-router';
import React from 'react';
import {Platform} from 'react-native';

import {HapticTab} from '@/components/HapticTab';
import {IconSymbol} from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import {Colors} from '@/constants/Colors';

import {useColorScheme} from '@/hooks/useColorScheme';
import {useAuthCheck} from '@/hooks/auth/useAuthCheck';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  useAuthCheck();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}
    >
      <Tabs.Screen
        name='index'
        options={{
          title: 'Calendar',
          tabBarIcon: ({color}) => <IconSymbol size={28} name='house.fill' color={color} />,
        }}
      />
      <Tabs.Screen
        name='explore'
        options={{
          title: 'PDF',
          tabBarIcon: ({color}) => <IconSymbol size={28} name='document.fill' color={color} />,
        }}
      />
      <Tabs.Screen
        name='help'
        options={{
          title: '도움말',
          tabBarIcon: ({color}) => (
            <IconSymbol size={28} name='questionmark.app.fill' color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
