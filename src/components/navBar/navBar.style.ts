import { StyleSheet } from 'react-native';
import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  slot: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  footer: {
    backgroundColor: Colors.backgroundDarker,
    paddingHorizontal: Spacing.medium,
    paddingTop: Spacing.small,
  },
  bar: {
    flexDirection: 'row',
    gap: Spacing.tiny,
    padding: Spacing.small,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.tiny,
    paddingVertical: Spacing.small,
    borderRadius: Radius.medium,
    borderWidth: BorderWidths.thin,
    borderColor: 'transparent',
  },
  tabFocused: {
    borderColor: Colors.textLighter,
  },
});
