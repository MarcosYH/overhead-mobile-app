import { ProfileContent } from '@/components/profileContent/profileContent';
import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';

export default function ProfilScreen() {
  return (
    <Screen>
      <ScreenHeader title="Profil" />
      <ProfileContent />
    </Screen>
  );
}
