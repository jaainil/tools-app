import { Link, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookmarks } from './bookmarks';
import { categories, tools, type Category, type ToolEntry } from './catalog';
import { Glyph, mono, useToolboxTheme } from './theme';

function DirectoryPage({ children }: { children: ReactNode }) {
  const colors = useToolboxTheme();
  return (
    <SafeAreaView
      edges={Platform.OS === 'android' ? ['top', 'left', 'right'] : ['left', 'right']}
      style={[styles.page, { backgroundColor: colors.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

function DirectoryHeading({ title, subtitle }: { title: string; subtitle: string }) {
  const colors = useToolboxTheme();
  return (
    <View style={styles.heading}>
      <View style={styles.headingCopy}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: colors.secondary }]}>{subtitle}</Text>
      </View>
      <View style={[styles.mark, { backgroundColor: colors.selected }]}>
        <Glyph name={title === 'Saved' ? 'bookmark' : 'grid'} color={colors.accent} size={24} />
      </View>
    </View>
  );
}

function FeaturedTool() {
  const colors = useToolboxTheme();
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Open Subnet Calculator"
      android_ripple={{ color: colors.featureSecondary, foreground: true }}
      onPress={() => router.push('/tool/subnet')}
      style={({ pressed }) => [
        styles.feature,
        { backgroundColor: colors.feature, opacity: pressed ? 0.9 : 1 },
      ]}>
      <View style={styles.ticketRow} accessible={false} importantForAccessibility="no-hide-descendants">
        <View style={[styles.ticket, { backgroundColor: colors.ticket }]}>
          <Text style={[styles.ticketText, { color: colors.ticketInk }]}>192.168.1.0/24</Text>
        </View>
        <Glyph name="subnet" color={colors.featureSecondary} size={25} />
      </View>
      <View style={styles.featureBottom}>
        <View style={styles.headingCopy}>
          <Text style={[styles.featureTitle, { color: colors.featureInk }]}>Subnet Calculator</Text>
          <Text style={[styles.featureHint, { color: colors.featureSecondary }]}>
            Get the network, mask, and host range from an IPv4 address.
          </Text>
        </View>
        <View style={[styles.featureArrow, { backgroundColor: colors.ticket }]}>
          <Glyph name="arrow" color={colors.ticketInk} />
        </View>
      </View>
    </Pressable>
  );
}

function ToolRow({ tool }: { tool: ToolEntry }) {
  const colors = useToolboxTheme();
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${tool.title}. ${tool.description}`}
      android_ripple={{ color: colors.selected }}
      onPress={() => router.push({ pathname: '/tool/[id]', params: { id: tool.id } })}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: colors.line, backgroundColor: pressed ? colors.selected : undefined },
      ]}>
      <View style={[styles.rowIcon, { backgroundColor: colors.selected }]}>
        <Glyph name={tool.icon} color={colors.accent} />
      </View>
      <View style={styles.headingCopy}>
        <Text style={[styles.rowTitle, { color: colors.ink }]}>{tool.title}</Text>
        <Text style={[styles.rowDescription, { color: colors.secondary }]}>{tool.description}</Text>
      </View>
      <Glyph name="next" color={colors.secondary} size={18} />
    </Pressable>
  );
}

function ToolList({ items }: { items: readonly ToolEntry[] }) {
  const colors = useToolboxTheme();
  return (
    <View style={[styles.list, { borderTopColor: colors.line }]}>
      {items.map((tool) => <ToolRow key={tool.id} tool={tool} />)}
    </View>
  );
}

export function ToolsScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const colors = useToolboxTheme();
  const term = query.trim().toLowerCase();
  const items = tools.filter(
    (tool) =>
      (category === 'All' || tool.category === category) &&
      `${tool.title} ${tool.description} ${tool.category}`.toLowerCase().includes(term),
  );

  return (
    <DirectoryPage>
      <DirectoryHeading title="Toolbox" subtitle="IT utilities for quick checks and conversions." />
      <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Glyph name="search" color={colors.secondary} size={21} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel="Search tools"
          placeholder="Search tools"
          placeholderTextColor={colors.secondary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.ink }]}
        />
        {query.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.clear}>
            <Glyph name="clear" color={colors.secondary} size={19} />
          </Pressable>
        )}
      </View>
      {!term && category === 'All' && <FeaturedTool />}
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
          Browse tools
        </Text>
        <View style={styles.filters}>
          {categories.map((value) => {
            const selected = category === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCategory(value)}
                style={({ pressed }) => [
                  styles.filter,
                  { backgroundColor: selected ? colors.accent : pressed ? colors.selected : colors.surface,
                    borderColor: selected ? colors.accent : colors.line },
                ]}>
                <Text style={[styles.filterText, { color: selected ? colors.onAccent : colors.ink }]}>{value}</Text>
              </Pressable>
            );
          })}
        </View>
        {items.length > 0 ? <ToolList items={items} /> : (
          <EmptyState title="No matching tools" message="Try another search or choose All." />
        )}
      </View>
    </DirectoryPage>
  );
}

export function SavedScreen() {
  const { saved, ready, error, retry } = useBookmarks();
  const colors = useToolboxTheme();
  const items = tools.filter(({ id }) => saved.includes(id));
  return (
    <DirectoryPage>
      <DirectoryHeading title="Saved" subtitle="The tools you want to keep handy." />
      {!ready ? (
        <EmptyState title={error ?? 'Loading saved tools…'}>
          {error && (
            <Pressable accessibilityRole="button" onPress={retry} style={styles.emptyAction}>
              <Text style={[styles.filterText, { color: colors.accent }]}>Try again</Text>
            </Pressable>
          )}
        </EmptyState>
      ) : items.length ? (
        <ToolList items={items} />
      ) : (
        <EmptyState
          title="No saved tools yet"
          message="Open any tool and tap its bookmark to save it here.">
          <Link href="/" style={[styles.emptyAction, styles.filterText, { color: colors.accent }]}>Browse tools</Link>
        </EmptyState>
      )}
    </DirectoryPage>
  );
}

function EmptyState({ title, message, children }: { title: string; message?: string; children?: ReactNode }) {
  const colors = useToolboxTheme();
  return (
    <View style={[styles.empty, { borderColor: colors.line, backgroundColor: colors.surface }]}>
      <Text accessibilityLiveRegion="polite" style={[styles.rowTitle, { color: colors.ink }]}>{title}</Text>
      {message && <Text style={[styles.subtitle, { color: colors.secondary }]}>{message}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 22, paddingBottom: 28, gap: 20 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headingCopy: { flex: 1, gap: 5 },
  title: { fontSize: 40, fontWeight: '800', letterSpacing: -1.5 },
  subtitle: { fontSize: 15, lineHeight: 21 },
  mark: { width: 49, height: 49, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  search: { minHeight: 53, paddingLeft: 15, flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderRadius: 15 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 51, paddingEnd: 10, fontSize: 16 },
  clear: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  feature: { borderRadius: 22, padding: 19, gap: 22, overflow: 'hidden' },
  ticketRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  ticket: { flexShrink: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  ticketText: { fontFamily: mono, fontSize: 13, fontWeight: '600' },
  featureBottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  featureTitle: { fontSize: 25, fontWeight: '700', letterSpacing: -0.65 },
  featureHint: { fontSize: 14, lineHeight: 20 },
  featureArrow: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  filter: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 24, borderWidth: 1, justifyContent: 'center' },
  filterText: { fontSize: 14, fontWeight: '600' },
  list: { borderTopWidth: StyleSheet.hairlineWidth },
  row: { minHeight: 68, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { height: 40, width: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '700' },
  rowDescription: { fontSize: 14, lineHeight: 18 },
  empty: { borderWidth: 1, borderRadius: 16, padding: 19, gap: 7 },
  emptyAction: { minHeight: 48, paddingVertical: 14, alignSelf: 'flex-start' },
});
