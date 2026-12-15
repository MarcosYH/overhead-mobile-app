import close from '@/assets/icons/close.svg';
import filter from '@/assets/icons/filter.svg';
import locate from '@/assets/icons/locate.svg';
import tabGlobe from '@/assets/icons/tabGlobe.svg';
import tabLaunches from '@/assets/icons/tabLaunches.svg';
import tabOverhead from '@/assets/icons/tabOverhead.svg';
import tabProfile from '@/assets/icons/tabProfile.svg';

export type IconName = keyof typeof IconFiles;

export const IconFiles = {
  close,
  filter,
  locate,
  tabGlobe,
  tabOverhead,
  tabLaunches,
  tabProfile,
} satisfies Record<string, number>;
