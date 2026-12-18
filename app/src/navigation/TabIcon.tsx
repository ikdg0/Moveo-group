import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { MainTabsParamList } from './types';

const icons = {
  Home: ['home-outline', 'home'],
  History: ['calendar-outline', 'calendar'],
  Support: ['chatbubble-ellipses-outline', 'chatbubble-ellipses'],
  Profile: ['person-outline', 'person'],
} as const;

interface Props { name: keyof MainTabsParamList; focused: boolean; }

export function TabIcon({ name, focused }: Props): React.ReactElement {
  const { color } = useTheme();
  return <Ionicons name={icons[name][focused ? 1 : 0]} size={23} color={focused ? color.gold : color.muted} />;
}
