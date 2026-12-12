import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { BookmarksProvider } from '@/toolbox/bookmarks';
import { useToolboxTheme } from '@/toolbox/theme';

export default function RootLayout() {
  const colors = useToolboxTheme();
  const base = colors.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          background: colors.background,
          card: colors.background,
          border: colors.line,
          primary: colors.accent,
          text: colors.ink,
        },
      }}>
      <StatusBar style={colors.dark ? 'light' : 'dark'} />
      <BookmarksProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="tool/[id]"
            options={{ title: 'Tool', headerBackButtonDisplayMode: 'minimal' }}
          />
        </Stack>
      </BookmarksProvider>
    </ThemeProvider>
  );
}
