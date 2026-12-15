import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/designSystem/abstracts/layout';
import { Button } from '@/designSystem/components/Button/Button';
import { styles } from '@/designSystem/components/FilterSheet/FilterSheet.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type FilterSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function FilterSheet({ visible, onClose, children }: FilterSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Fermer les filtres" style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.large }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Typography variant="screenTitle" color="titleWhite" accessibilityRole="header">
            Filtres
          </Typography>
          <Button label="Terminé" primary onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      </View>
    </Modal>
  );
}
