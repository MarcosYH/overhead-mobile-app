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
    paddingHorizontal: Spacing.small,
    paddingTop: Spacing.small,
    backgroundColor: Colors.backgroundDarker,
  },
  fixed: {
    position: 'relative',
  },
  onTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    gap: Spacing.tiny,
    padding: Spacing.tiny,
    borderRadius: Radius.large,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.tiny,
    paddingVertical: Spacing.tiny,
    borderRadius: Radius.medium,
    borderWidth: BorderWidths.regular,
    borderColor: 'transparent',
  },
  tabFocused: {
    borderColor: Colors.textLighter,
  },
});
