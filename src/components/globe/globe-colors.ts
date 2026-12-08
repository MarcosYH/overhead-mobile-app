import { KindColors, UserColor } from '@/constants/theme';

/** Colours handed to the CesiumJS page, so the globe matches the app theme. */
export const GLOBE_COLORS = { user: UserColor, ...KindColors };
