import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookmarks } from '@/toolbox/bookmarks';
import { tools } from '@/toolbox/catalog';
import { ToolForm } from '@/toolbox/tool-form';
import { Glyph, useToolboxTheme } from '@/toolbox/theme';
import { VideoInspector } from '@/toolbox/video-inspector';

export default function ToolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tool = tools.find((entry) => entry.id === id);
  const { saved, ready, pending, error, retry, toggle } = useBookmarks();
  const colors = useToolboxTheme();
  const isSaved = tool ? saved.includes(tool.id) : false;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.page, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: tool?.category ?? 'Tool',
          headerRight: tool ? () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isSaved ? 'Remove from saved tools' : 'Save tool'}
              accessibilityState={{ disabled: !ready || pending, selected: isSaved }}
              disabled={!ready || pending}
              onPress={() => { void toggle(tool.id); }}
              style={({ pressed }) => [styles.bookmark, { opacity: !ready || pending || pressed ? 0.5 : 1 }]}>
              <Glyph name={isSaved ? 'bookmarked' : 'bookmark'} color={colors.accent} />
            </Pressable>
          ) : undefined,
        }}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {tool ? (
          <>
            <View style={[styles.icon, { backgroundColor: colors.selected }]}>
              <Glyph name={tool.icon} color={colors.accent} size={25} />
            </View>
            <View style={styles.intro}>
              <Text accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{tool.title}</Text>
              <Text style={[styles.hint, { color: colors.secondary }]}>{tool.hint}</Text>
            </View>
            {error && (
              <View>
                <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>
                {!ready && (
                  <Pressable accessibilityRole="button" onPress={retry} style={styles.bookmark}>
                    <Text style={{ color: colors.accent }}>Retry</Text>
                  </Pressable>
                )}
              </View>
            )}
            {tool.id === 'video' ? <VideoInspector /> : <ToolForm key={tool.id} id={tool.id} />}
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>Tool not found</Text>
            <Link href="/" style={{ color: colors.accent }}>Browse tools</Link>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 22, gap: 17 },
  bookmark: { minWidth: 48, minHeight: 48, paddingHorizontal: 10, justifyContent: 'center', alignItems: 'center' },
  icon: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  intro: { gap: 7, marginBottom: 6 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  hint: { fontSize: 16, lineHeight: 23 },
});
