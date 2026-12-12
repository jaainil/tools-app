import { Tabs } from 'expo-router';

import { Glyph, useToolboxTheme } from '@/toolbox/theme';

export default function AppTabs() {
  const colors = useToolboxTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.line },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tools',
          tabBarIcon: ({ color }) => <Glyph name="grid" color={color ?? colors.accent} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color }) => <Glyph name="bookmark" color={color ?? colors.accent} />,
        }}
      />
    </Tabs>
  );
}
