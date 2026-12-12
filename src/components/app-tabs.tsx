import { NativeTabs } from 'expo-router/native-tabs';
import { useToolboxTheme } from '@/toolbox/theme';

export default function AppTabs() {
  const colors = useToolboxTheme();

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.selected}
      tintColor={colors.accent}
      labelStyle={{ default: { color: colors.secondary }, selected: { color: colors.accent } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Tools</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
          md="grid_view"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="saved">
        <NativeTabs.Trigger.Label>Saved</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bookmark', selected: 'bookmark.fill' }}
          md={{ default: 'bookmark_border', selected: 'bookmark' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
