import { DMMono_300Light } from '@expo-google-fonts/dm-mono/300Light';
import { DMMono_300Light_Italic } from '@expo-google-fonts/dm-mono/300Light_Italic';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono/400Regular';
import { DMMono_400Regular_Italic } from '@expo-google-fonts/dm-mono/400Regular_Italic';
import { DMMono_500Medium } from '@expo-google-fonts/dm-mono/500Medium';
import { DMMono_500Medium_Italic } from '@expo-google-fonts/dm-mono/500Medium_Italic';
import { Quicksand_300Light } from '@expo-google-fonts/quicksand/300Light';
import { Quicksand_400Regular } from '@expo-google-fonts/quicksand/400Regular';
import { Quicksand_500Medium } from '@expo-google-fonts/quicksand/500Medium';
import { Quicksand_700Bold } from '@expo-google-fonts/quicksand/700Bold';
import { Roboto_300Light } from '@expo-google-fonts/roboto/300Light';
import { Roboto_300Light_Italic } from '@expo-google-fonts/roboto/300Light_Italic';
import { Roboto_400Regular } from '@expo-google-fonts/roboto/400Regular';
import { Roboto_400Regular_Italic } from '@expo-google-fonts/roboto/400Regular_Italic';
import { Roboto_500Medium } from '@expo-google-fonts/roboto/500Medium';
import { Roboto_500Medium_Italic } from '@expo-google-fonts/roboto/500Medium_Italic';
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold';
import { Roboto_700Bold_Italic } from '@expo-google-fonts/roboto/700Bold_Italic';
import { SpaceGrotesk_300Light } from '@expo-google-fonts/space-grotesk/300Light';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

import type { FontName } from '@/designSystem/abstracts/fonts';

export const FontFiles = {
  'Quicksand-Light': Quicksand_300Light,
  'Quicksand-LightItalic': Quicksand_300Light,
  'Quicksand-Regular': Quicksand_400Regular,
  'Quicksand-RegularItalic': Quicksand_400Regular,
  'Quicksand-Medium': Quicksand_500Medium,
  'Quicksand-MediumItalic': Quicksand_500Medium,
  'Quicksand-Bold': Quicksand_700Bold,
  'Quicksand-BoldItalic': Quicksand_700Bold,
  'Roboto-Light': Roboto_300Light,
  'Roboto-LightItalic': Roboto_300Light_Italic,
  'Roboto-Regular': Roboto_400Regular,
  'Roboto-RegularItalic': Roboto_400Regular_Italic,
  'Roboto-Medium': Roboto_500Medium,
  'Roboto-MediumItalic': Roboto_500Medium_Italic,
  'Roboto-Bold': Roboto_700Bold,
  'Roboto-BoldItalic': Roboto_700Bold_Italic,
  'SpaceGrotesk-Light': SpaceGrotesk_300Light,
  'SpaceGrotesk-LightItalic': SpaceGrotesk_300Light,
  'SpaceGrotesk-Regular': SpaceGrotesk_400Regular,
  'SpaceGrotesk-RegularItalic': SpaceGrotesk_400Regular,
  'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
  'SpaceGrotesk-MediumItalic': SpaceGrotesk_500Medium,
  'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,
  'SpaceGrotesk-BoldItalic': SpaceGrotesk_700Bold,
  'DMMono-Light': DMMono_300Light,
  'DMMono-LightItalic': DMMono_300Light_Italic,
  'DMMono-Regular': DMMono_400Regular,
  'DMMono-RegularItalic': DMMono_400Regular_Italic,
  'DMMono-Medium': DMMono_500Medium,
  'DMMono-MediumItalic': DMMono_500Medium_Italic,
  'DMMono-Bold': DMMono_500Medium,
  'DMMono-BoldItalic': DMMono_500Medium_Italic,
} satisfies Record<FontName, number>;
