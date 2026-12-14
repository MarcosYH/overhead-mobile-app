import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';

export default function ProfilScreen() {
  return (
    <Screen>
      <ScreenHeader title="Profil" />
      <StatusMessage message="Profil" />
    </Screen>
  );
}
