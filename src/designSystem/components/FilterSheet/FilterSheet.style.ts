import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { HandleSize, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
  },
  sheet: {
    maxHeight: '75%',
    paddingHorizontal: Spacing.xlarge,
    paddingTop: Spacing.medium,
    borderTopLeftRadius: Radius.xlarge,
    borderTopRightRadius: Radius.xlarge,
    backgroundColor: Colors.surfaceRaised,
  },
  handle: {
    alignSelf: 'center',
    ...HandleSize,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
    marginBottom: Spacing.medium,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.large,
  },
  content: {
    gap: Spacing.xlarge,
    paddingBottom: Spacing.small,
  },
});
