import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { ToolId } from './catalog';
import { Action, Result } from './controls';
import { formatJson, timestampDetails } from './conversions';
import { dnsLookup, recordTypes, registrationLookup, subnetDetails, type RecordType } from './network';
import { mono, useToolboxTheme } from './theme';

type FormId = Exclude<ToolId, 'video'>;
const formFields = {
  subnet: { label: 'IPv4 address / prefix', placeholder: '192.168.1.10/24', action: 'Calculate', busy: 'Calculating…' },
  dns: { label: 'Domain or hostname', placeholder: 'example.com', action: 'Look up DNS', busy: 'Looking up…' },
  whois: { label: 'Domain name', placeholder: 'example.com', action: 'Look up domain', busy: 'Looking up…' },
  json: { label: 'JSON input', placeholder: '{"status":"ok"}', action: 'Format JSON', busy: 'Formatting…' },
  timestamp: { label: 'Unix timestamp', placeholder: '1700000000', action: 'Convert to UTC', busy: 'Converting…' },
  url: { label: 'Text or URL component', placeholder: 'hello world', action: 'Encode', busy: 'Encoding…' },
} satisfies Record<FormId, { label: string; placeholder: string; action: string; busy: string }>;

const units = ['Seconds', 'Milliseconds'] as const;

export function ToolForm({ id }: { id: FormId }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<RecordType>('A');
  const [unit, setUnit] = useState<(typeof units)[number]>('Seconds');
  const running = useRef(false);
  const colors = useToolboxTheme();
  const field = formFields[id];
  const multiline = id === 'json' || id === 'url';

  function clearResult() {
    setOutput(null);
    setError('');
  }

  async function run(alternate = false) {
    if (running.current) return;
    Keyboard.dismiss();
    clearResult();
    if (input.length === 0 || (id !== 'url' && !input.trim())) {
      setError('Enter a value to continue.');
      return;
    }
    running.current = true;
    setBusy(true);
    try {
      switch (id) {
        case 'subnet': setOutput(subnetDetails(input)); break;
        case 'dns': setOutput(await dnsLookup(input, record)); break;
        case 'whois': setOutput(await registrationLookup(input)); break;
        case 'json': setOutput(formatJson(input, alternate)); break;
        case 'timestamp': setOutput(timestampDetails(input, unit)); break;
        case 'url': setOutput(alternate ? decodeURIComponent(input) : encodeURIComponent(input)); break;
      }
    } catch (problem) {
      if (problem instanceof SyntaxError && id === 'json') {
        setError('Invalid JSON. Check quotes, brackets, and commas, then try again.');
      } else if (problem instanceof URIError) {
        setError('This text can’t be converted. Check for incomplete percent escapes or invalid characters.');
      } else if (id === 'dns' || id === 'whois') {
        setError(problem instanceof Error && /^(Enter|The DNS|The registration)/.test(problem.message)
          ? problem.message : 'The lookup didn’t finish. Check your connection and try again.');
      } else {
        setError(problem instanceof Error ? problem.message : 'Couldn’t complete the operation.');
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={styles.form}>
      <Text style={[styles.label, { color: colors.ink }]}>{field.label}</Text>
      <TextInput
        accessibilityLabel={field.label}
        value={input}
        placeholder={field.placeholder}
        placeholderTextColor={colors.secondary}
        onChangeText={(value) => { setInput(value); clearResult(); }}
        editable={!busy}
        multiline={multiline}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        keyboardType={id === 'dns' || id === 'whois' ? 'url' : 'default'}
        onSubmitEditing={multiline ? undefined : () => { void run(); }}
        style={[
          styles.input,
          multiline && styles.multiline,
          { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line },
        ]}
      />
      {id === 'dns' && (
        <Choices label="Record type" values={recordTypes} value={record} disabled={busy}
          onChange={(value) => { setRecord(value); clearResult(); }} />
      )}
      {id === 'timestamp' && (
        <Choices label="Input unit" values={units} value={unit} disabled={busy}
          onChange={(value) => { setUnit(value); clearResult(); }} />
      )}
      <View style={styles.actions}>
        <Action label={busy ? field.busy : field.action} inactive={busy} onPress={() => { void run(); }} />
        {multiline && (
          <Action label={id === 'json' ? 'Minify' : 'Decode'} secondary inactive={busy} onPress={() => { void run(true); }} />
        )}
        {id === 'timestamp' && (
          <Action label="Use current time" secondary onPress={() => {
            const now = String(unit === 'Seconds' ? Math.floor(Date.now() / 1000) : Date.now());
            setInput(now);
            setError('');
            setOutput(timestampDetails(now, unit));
          }} />
        )}
      </View>
      {error ? <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text> : null}
      {output !== null && <Result key={output} value={output} />}
    </View>
  );
}

function Choices<T extends string>({ label, values, value, disabled, onChange }: {
  label: string;
  values: readonly T[];
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  const colors = useToolboxTheme();
  return (
    <View style={styles.form}>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
      <View style={styles.actions}>
        {values.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: value === item, disabled }}
            disabled={disabled}
            onPress={() => onChange(item)}
            style={({ pressed }) => [
              styles.choice,
              { backgroundColor: value === item ? colors.selected : colors.surface, borderColor: value === item ? colors.accent : colors.line, opacity: pressed ? 0.7 : 1 },
            ]}>
            <Text style={[styles.label, { color: colors.ink }]}>{item}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 11 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { minHeight: 50, borderWidth: 1, borderRadius: 12, padding: 13, fontFamily: mono, fontSize: 15 },
  multiline: { minHeight: 118, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
});
