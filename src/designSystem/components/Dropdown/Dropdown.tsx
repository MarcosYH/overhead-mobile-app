import { Image } from 'expo-image';
import { useState, type PropsWithChildren } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { IconFiles, type IconName } from '@/designSystem/base/icons';
import { styles } from '@/designSystem/components/Dropdown/Dropdown.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type DropdownProps = PropsWithChildren<{
  label: string;
  icon: IconName;
}>;

export function Dropdown({ label, icon, children }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const screen = useWindowDimensions();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen((current) => !current)}
      style={styles.trigger}>
      <Typography variant="sectionTitle" color="titleWhite">
        {label}
      </Typography>
      <Image source={IconFiles[icon]} style={styles.icon} />
      {open && (
        <View style={[styles.anchor, { width: screen.width, height: screen.height }]}>
          <View
            onStartShouldSetResponder={() => true}
            style={styles.panel}>
            {children}
          </View>
        </View>
      )}
    </Pressable>
  );
}
