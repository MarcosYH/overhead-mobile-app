import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing, Type } from '../tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function FilterSheet({ visible, onClose, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fermer les filtres" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.four }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Filtres</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10} style={styles.done}>
            <Text style={styles.doneLabel}>Terminé</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      </View>
    </Modal>
  );
}

export function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    maxHeight: '75%',
    paddingHorizontal: Spacing.six,
    paddingTop: Spacing.three,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    backgroundColor: Colors.surfaceRaised,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.four,
  },
  title: {
    ...Type.screenTitle,
    color: Colors.text,
  },
  done: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
  },
  doneLabel: {
    ...Type.label,
    color: Colors.background,
  },
  content: {
    gap: Spacing.five,
    paddingBottom: Spacing.two,
  },
  section: {
    gap: Spacing.three,
  },
  sectionTitle: {
    ...Type.overline,
    color: Colors.textSecondary,
  },
});
