import Constants from 'expo-constants';

import { PASS_ELEVATION_DEGREES } from '@/utils/satellite-predictions';

export const PROFILE_SECTIONS = [
  {
    title: 'À propos',
    text: '« Qu’est-ce qui passe au-dessus de ma tête, là, maintenant ? » Projet de groupe React Native : Samy Sadaoui, Raphaël Vasseur, Boris Yehouessi.',
  },
  {
    title: 'Visibilité',
    text: `Orbites calculées sur le téléphone. Un passage compte dès ${PASS_ELEVATION_DEGREES}° au-dessus de l’horizon.`,
  },
  { title: 'Version', text: `Overhead ${Constants.expoConfig?.version ?? ''}` },
];
