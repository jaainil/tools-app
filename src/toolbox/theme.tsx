import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useColorScheme, type ColorValue } from 'react-native';

const light = {
  dark: false,
  background: '#F6F7F2',
  surface: '#FFFFFF',
  ink: '#192923',
  secondary: '#54655D',
  line: '#D9DFD7',
  selected: '#DFEDE3',
  accent: '#1A5B42',
  onAccent: '#FFFFFF',
  error: '#9B382C',
  feature: '#183B31',
  featureInk: '#F9FBF5',
  featureSecondary: '#C8DED1',
  ticket: '#F6C9A6',
  ticketInk: '#31251D',
};

const dark: typeof light = {
  ...light,
  dark: true,
  background: '#151C19',
  surface: '#202925',
  ink: '#F0F5EF',
  secondary: '#ADBCB4',
  line: '#37453D',
  selected: '#2B473A',
  accent: '#A2DCB9',
  onAccent: '#152C20',
  error: '#FFB3A5',
  feature: '#234A3E',
};

export function useToolboxTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}

export const mono = Platform.select({ ios: 'ui-monospace', default: 'monospace' });

const symbols = {
  grid: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
  bookmark: { ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' },
  bookmarked: { ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  clear: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  next: { ios: 'chevron.forward', android: 'chevron_right', web: 'chevron_right' },
  arrow: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  subnet: { ios: 'point.3.connected.trianglepath.dotted', android: 'lan', web: 'lan' },
  dns: { ios: 'network', android: 'dns', web: 'dns' },
  whois: { ios: 'globe', android: 'public', web: 'public' },
  json: { ios: 'curlybraces', android: 'data_object', web: 'data_object' },
  timestamp: { ios: 'clock', android: 'schedule', web: 'schedule' },
  url: { ios: 'link', android: 'link', web: 'link' },
  video: { ios: 'film', android: 'movie', web: 'movie' },
  copy: { ios: 'document.on.document', android: 'content_copy', web: 'content_copy' },
} satisfies Record<string, SymbolViewProps['name']>;

export type GlyphName = keyof typeof symbols;

export function Glyph({ name, color, size = 22 }: { name: GlyphName; color: ColorValue; size?: number }) {
  return <SymbolView name={symbols[name]} size={size} tintColor={color} accessible={false} />;
}
