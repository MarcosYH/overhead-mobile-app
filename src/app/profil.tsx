import { ProfileContent } from '@/components/ProfileContent/ProfileContent';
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
