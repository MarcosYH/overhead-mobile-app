import { Image } from 'expo-image';
import { useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';
import { IconFiles, type IconName } from '@/designSystem/base/icons';
import { styles } from '@/designSystem/components/Dropdown/Dropdown.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type DropdownProps = PropsWithChildren<{
  label: string;
  icon: IconName;
}>;

type PanelSpot = { top: number; left: number };

export function Dropdown({ label, icon, children }: DropdownProps) {
  const trigger = useRef<ComponentRef<typeof View>>(null);
  const [spot, setSpot] = useState<PanelSpot | null>(null);
  const openPanel = () =>
    trigger.current?.measureInWindow((left, top, width, height) =>
      setSpot({ top: top + height + Spacing.small, left }),
    );
  const closePanel = () => setSpot(null);
  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityState={{ expanded: !!spot }}
        onPress={openPanel}
        style={styles.trigger}
      >
        <Typography variant="sectionTitle" color="titleWhite">
          {label}
        </Typography>
        <Image source={IconFiles[icon]} style={styles.icon} />
      </Pressable>
      <Modal
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        visible={!!spot}
        onRequestClose={closePanel}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={closePanel} />
        <View style={[styles.panel, spot]}>{children}</View>
      </Modal>
    </>
  );
}
