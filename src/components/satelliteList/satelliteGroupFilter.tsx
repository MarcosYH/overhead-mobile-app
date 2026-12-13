import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, Radius, Spacing } from '@/designSystem/abstracts/layout';
import { Typography } from '@/designSystem/components/typography';
import { SATELLITE_GROUPS, type SatelliteGroup } from '@/services/celestrak.service';

type SatelliteGroupFilterProps = {
  visible: boolean;
  selectedGroups: SatelliteGroup[];
  onToggle: (group: SatelliteGroup) => void;
  onApply: () => void;
  onCancel: () => void;
};

export function SatelliteGroupFilter({
  visible,
  selectedGroups,
  onToggle,
  onApply,
  onCancel,
}: SatelliteGroupFilterProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={visible}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Fermer les filtres"
          accessibilityRole="button"
          onPress={onCancel}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.panel}>
          <Typography variant="sectionTitle" color="titleWhite">
            Groupes de satellites
          </Typography>
          <Typography variant="caption" color="textLight">
            Choisis les groupes dont tu veux voir les prochains passages.
          </Typography>

          <View style={styles.options}>
            {SATELLITE_GROUPS.map(({ id, label }) => {
              const checked = selectedGroups.includes(id);
              return (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  key={id}
                  onPress={() => onToggle(id)}
                  style={styles.option}>
                  <View
                    style={[
                      styles.checkbox,
                      checked && styles.checkboxChecked,
                    ]}>
                    {checked && (
                      <Typography variant="caption" color="titleWhite">
                        ✓
                      </Typography>
                    )}
                  </View>
                  <Typography variant="body" color="titleWhite">
                    {label}
                  </Typography>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={styles.cancelButton}>
              <Typography variant="label" color="textLight">
                Annuler
              </Typography>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onApply}
              style={styles.applyButton}>
              <Typography variant="label" color="titleWhite">
                Appliquer
              </Typography>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    padding: Spacing.large,
  },
  panel: {
    width: '100%',
    maxWidth: 420,
    gap: Spacing.medium,
    borderRadius: Radius.large,
    borderWidth: BorderWidths.thin,
    borderColor: Colors.backgroundSecond,
    backgroundColor: Colors.backgroundDarker,
    padding: Spacing.large,
  },
  options: {
    gap: Spacing.small,
  },
  option: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
  },
  checkbox: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BorderWidths.thick,
    borderColor: Colors.textLight,
    borderRadius: Radius.small,
  },
  checkboxChecked: {
    borderColor: Colors.accentOrange,
    backgroundColor: Colors.accentOrange,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.small,
    marginTop: Spacing.small,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: Spacing.medium,
  },
  applyButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: Radius.medium,
    backgroundColor: Colors.backgroundSecond,
    paddingHorizontal: Spacing.large,
  },
});
