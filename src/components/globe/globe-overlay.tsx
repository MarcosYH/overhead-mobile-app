import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Type } from '@/design-system';

export function GlobeOverlay({
  ready,
  error,
  onRetry,
}: {
  ready: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <View style={styles.overlay}>
        <Text style={styles.text}>Impossible d’afficher le globe 3D.</Text>
        <Text style={styles.hint}>{error}</Text>
        <Pressable style={styles.retry} onPress={onRetry}>
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }
  if (ready) return null;
  return (
    <View style={styles.overlay} pointerEvents="none">
      <ActivityIndicator color={Colors.accent} />
      <Text style={styles.text}>Chargement du globe…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.five,
    backgroundColor: Colors.background,
  },
  text: {
    ...Type.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  hint: {
    ...Type.dataSmall,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  retry: {
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceRaised,
  },
  retryText: {
    ...Type.label,
    color: Colors.text,
  },
});
