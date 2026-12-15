import { openBrowserAsync } from 'expo-web-browser';
import { ScrollView } from 'react-native';

import { styles } from '@/components/profileContent/profileContent.style';
import { ProfileHeader } from '@/components/profileHeader/profileHeader';
import { CREDITS } from '@/constants/credits';
import { PROFILE_SECTIONS } from '@/constants/profileSections';
import { ListRow } from '@/designSystem/components/ListRow/ListRow';
import { TextSection } from '@/designSystem/components/TextSection/TextSection';
import { useCurrentPlace } from '@/hooks/useCurrentPlace';

export function ProfileContent() {
  const { place, error } = useCurrentPlace();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ProfileHeader place={place} error={error} />
      {PROFILE_SECTIONS.map(({ title, text }) => (
        <TextSection key={title} title={title} text={text} />
      ))}
      <TextSection title="Crédits" text="Sources de données et bibliothèques utilisées.">
        {CREDITS.map(({ name, detail, url }) => (
          <ListRow key={name} title={name} detail={detail} detailVariant="text" onPress={() => void openBrowserAsync(url)} />
        ))}
      </TextSection>
    </ScrollView>
  );
}
