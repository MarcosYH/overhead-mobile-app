import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/designSystem/abstracts/layout';
import { styles } from '@/designSystem/components/bottomSheet.style';
import { IconButton } from '@/designSystem/components/iconButton';
import { Typography } from '@/designSystem/components/typography';

type BottomSheetProps = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ title, visible, onClose, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Fermer" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.large }]}>
          <View style={styles.header}>
            <Typography variant="cardTitle" color="titleWhite" accessibilityRole="header" style={styles.title}>
              {title}
            </Typography>
            <IconButton icon="close" label="Fermer" size="small" color="titleWhite" onPress={onClose} />
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
