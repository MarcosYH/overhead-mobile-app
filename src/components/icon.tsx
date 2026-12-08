import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { Colors } from '@/constants/theme';

/** SF Symbols on iOS, Material Symbols on Android, from one name. */
const ICONS = {
  globe: { ios: 'globe.europe.africa.fill', android: 'public', web: 'public' },
  list: { ios: 'list.bullet', android: 'list', web: 'list' },
  altitude: { ios: 'chart.bar.yaxis', android: 'height', web: 'height' },
  compass: { ios: 'location.north.line.fill', android: 'explore', web: 'explore' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  aircraft: { ios: 'airplane', android: 'flight', web: 'flight' },
  satellite: { ios: 'antenna.radiowaves.left.and.right', android: 'satellite_alt', web: 'satellite_alt' },
  debris: { ios: 'circle.dotted', android: 'scatter_plot', web: 'scatter_plot' },
  star: { ios: 'star', android: 'star', web: 'star' },
  starFill: { ios: 'star.fill', android: 'star', web: 'star' },
  bell: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  bellSlash: { ios: 'bell.slash', android: 'notifications_off', web: 'notifications_off' },
  location: { ios: 'location.fill', android: 'my_location', web: 'my_location' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  cloud: { ios: 'cloud.fill', android: 'cloud', web: 'cloud' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  wifiOff: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
  recenter: { ios: 'scope', android: 'center_focus_strong', web: 'center_focus_strong' },
  link: { ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' },
  satelliteView: { ios: 'photo', android: 'satellite', web: 'satellite' },
  mapView: { ios: 'map', android: 'map', web: 'map' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

export function Icon({ name, size = 18, color = Colors.text }: Props) {
  return <SymbolView name={ICONS[name]} size={size} tintColor={color} />;
}
