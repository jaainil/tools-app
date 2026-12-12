import { useEvent } from 'expo';
import * as DocumentPicker from 'expo-document-picker';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Action } from './controls';
import { useToolboxTheme } from './theme';

type Asset = DocumentPicker.DocumentPickerAsset;

export function VideoInspector() {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const picking = useRef(false);
  const colors = useToolboxTheme();

  async function pick() {
    if (picking.current) return;
    picking.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['video/*'],
        copyToCacheDirectory: true,
        multiple: false,
        base64: false,
      });
      if (!result.canceled) setAsset(result.assets[0]);
    } catch {
      setError('Couldn’t open this video. Choose another file and try again.');
    } finally {
      picking.current = false;
      setBusy(false);
    }
  }

  function clear() {
    setAsset(null);
    setError('');
  }

  return (
    <View style={styles.wrap}>
      {asset ? (
        <VideoDetails key={asset.uri} asset={asset} onReplace={() => { void pick(); }} onClear={clear} busy={busy} />
      ) : (
        <View style={[styles.empty, { borderColor: colors.line, backgroundColor: colors.surface }]}>
          <Text style={[styles.emptyTitle, { color: colors.ink }]}>No video selected</Text>
          <Text style={[styles.emptyCopy, { color: colors.secondary }]}>
            Choose a video from your device to preview it and check its duration, size, and dimensions.
            The file stays on your device.
          </Text>
          <Action label={busy ? 'Opening picker…' : 'Choose video'} inactive={busy} onPress={() => { void pick(); }} />
        </View>
      )}
      {error ? (
        <Text accessibilityRole="alert" style={{ color: colors.error }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function VideoDetails({ asset, onReplace, onClear, busy }: {
  asset: Asset;
  onReplace: () => void;
  onClear: () => void;
  busy: boolean;
}) {
  const colors = useToolboxTheme();
  const source: VideoSource = asset.uri;
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
  });
  const load = useEvent(player, 'sourceLoad', null);
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const track = load?.availableVideoTracks[0];
  const duration = load?.duration || player.duration;
  const type = asset.mimeType || asset.name.split('.').pop()?.toUpperCase() || 'Unknown';

  return (
    <View style={styles.wrap}>
      <View style={[styles.stage, { backgroundColor: '#0B1411' }]}>
        <VideoView
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls
          fullscreenOptions={{ enable: true }}
          accessibilityLabel={`Preview of ${asset.name}`}
        />
      </View>

      <View style={styles.fileRow}>
        <View style={styles.fileCopy}>
          <Text selectable style={[styles.fileName, { color: colors.ink }]}>{asset.name}</Text>
          <Text style={[styles.fileType, { color: colors.secondary }]}>
            {status === 'error' ? 'Playback unavailable' : 'Ready to inspect'}
          </Text>
        </View>
        <Action label="Replace" secondary onPress={onReplace} inactive={busy} />
      </View>

      {status === 'error' && (
        <Text accessibilityRole="alert" style={{ color: colors.error }}>
          This video can’t be played on this device. The file details may still be available below.
        </Text>
      )}

      <View style={[styles.details, { borderColor: colors.line }]}>
        <Detail label="Type" value={type} />
        <Detail label="Size" value={formatSize(asset.size)} />
        <Detail label="Duration" value={formatDuration(duration)} />
        <Detail
          label="Dimensions"
          value={track?.size ? `${track.size.width} × ${track.size.height}` : 'Not reported'}
        />
        <Detail
          label="Frame rate"
          value={track?.frameRate ? `${round(track.frameRate)} fps` : 'Not reported'}
          last
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onClear}
        style={({ pressed }) => [styles.clear, { opacity: pressed ? 0.6 : 1 }]}>
        <Text style={[styles.clearText, { color: colors.accent }]}>Close video</Text>
      </Pressable>
    </View>
  );
}

function Detail({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const colors = useToolboxTheme();
  return (
    <View style={[styles.detail, !last && { borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[styles.detailLabel, { color: colors.secondary }]}>{label}</Text>
      <Text selectable style={[styles.detailValue, { color: colors.ink }]}>{value}</Text>
    </View>
  );
}

function formatSize(size?: number) {
  if (!size || size < 0) return 'Not reported';
  if (size < 1024) return `${size} B`;
  if (size < 1024 ** 2) return `${round(size / 1024)} KB`;
  if (size < 1024 ** 3) return `${round(size / 1024 ** 2)} MB`;
  return `${round(size / 1024 ** 3)} GB`;
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Reading…';
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
    : `${minutes}:${String(rest).padStart(2, '0')}`;
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  empty: { borderWidth: 1, borderRadius: 18, padding: 20, gap: 11, alignItems: 'flex-start' },
  emptyTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  emptyCopy: { fontSize: 15, lineHeight: 22, marginBottom: 5 },
  stage: { width: '100%', aspectRatio: 16 / 9, borderRadius: 16, overflow: 'hidden' },
  video: { flex: 1 },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fileCopy: { flex: 1, minWidth: 0, gap: 3 },
  fileName: { fontSize: 16, fontWeight: '700' },
  fileType: { fontSize: 14 },
  details: { borderTopWidth: StyleSheet.hairlineWidth },
  detail: { minHeight: 48, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  detailLabel: { fontSize: 14, flexShrink: 0 },
  detailValue: { fontSize: 15, fontWeight: '600', flex: 1, textAlign: 'right' },
  clear: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  clearText: { fontSize: 15, fontWeight: '700' },
});
