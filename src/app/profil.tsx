import { ProfileContent } from '@/components/profileContent/profileContent';
import { Screen } from '@/designSystem/components/Screen/Screen';
import { ScreenHeader } from '@/designSystem/components/ScreenHeader/ScreenHeader';

export default function ProfilScreen() {
  return (
    <Screen>
      <ScreenHeader title="Profil" />
      <ProfileContent />
    </Screen>
  );
}
