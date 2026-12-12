import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Glyph, mono, useToolboxTheme, type GlyphName } from './theme';

export function Action({ label, onPress, secondary, inactive, icon }: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  inactive?: boolean;
  icon?: GlyphName;
}) {
  const colors = useToolboxTheme();
  const color = secondary ? colors.accent : colors.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        { backgroundColor: secondary ? colors.selected : colors.accent, opacity: pressed || inactive ? 0.6 : 1 },
      ]}>
      {icon && <Glyph name={icon} color={color} size={17} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Result({ value }: { value: string }) {
  const colors = useToolboxTheme();
  const [copyStatus, setCopyStatus] = useState('');

  async function copy() {
    try {
      if (!await Clipboard.setStringAsync(value)) throw new Error('Clipboard unavailable');
      setCopyStatus('Copied to clipboard');
    } catch {
      setCopyStatus('Couldn’t copy. You can select the result to copy it.');
    }
  }

  return (
    <View style={styles.result}>
      <View style={styles.resultHeader}>
        <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>Result</Text>
        <Action label="Copy" icon="copy" secondary onPress={() => { void copy(); }} />
      </View>
      <Text selectable style={[styles.value, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.surface }]}>
        {value}
      </Text>
      {copyStatus ? <Text accessibilityLiveRegion="polite" style={{ color: colors.secondary }}>{copyStatus}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  action: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7 },
  label: { fontSize: 15, fontWeight: '700' },
  result: { gap: 9, marginTop: 8 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  value: { fontFamily: mono, fontSize: 14, lineHeight: 22, padding: 14, borderWidth: 1, borderRadius: 12 },
});
