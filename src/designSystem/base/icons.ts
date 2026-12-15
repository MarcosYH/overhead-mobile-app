import close from '@/assets/icons/close.svg';
import filter from '@/assets/icons/filter.svg';
import locate from '@/assets/icons/locate.svg';

export type IconName = keyof typeof IconFiles;

export const IconFiles = {
  close,
  filter,
  locate,
} satisfies Record<string, number>;
