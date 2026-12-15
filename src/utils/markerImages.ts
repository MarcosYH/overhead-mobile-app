import { KindTones, type TrackedObjectKind } from '@/services/globeObjects.service';
import { Colors } from '@/designSystem/abstracts/colors';

const IMAGE_PIXELS = 64;

const PICTOGRAMS: Record<TrackedObjectKind, string> = {
  plane: 'M16 7V25M7 17L16 13L25 17M12 24L16 22L20 24',
  satellite: 'M13 13H19V19H13ZM6 12H10V20H6ZM22 12H26V20H22ZM10 16H13M19 16H22',
  debris:
    'M5 12H8V20H5ZM8 16H11M11 12H15L13.5 14.5L15.5 17L14 20H11ZM19 9L23 11L21 14L17 12ZM19 18L22 17L21 20ZM24 22L25 23M18 23L19 25',
};

export const MarkerImages = Object.fromEntries(
  Object.entries(PICTOGRAMS).map(([kind, path]) => [
    kind,
    markerUrl(kind as TrackedObjectKind, path),
  ]),
) as Record<TrackedObjectKind, string>;

function markerUrl(kind: TrackedObjectKind, path: string) {
  const markup = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${IMAGE_PIXELS}" height="${IMAGE_PIXELS}" viewBox="0 0 32 32">`,
    `<circle cx="16" cy="16" r="16" fill="${Colors[KindTones[kind]]}"/>`,
    `<path d="${path}" fill="none" stroke="${Colors.titleWhite}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}
