import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';

export default function LancementsScreen() {
  return (
    <Screen>
      <ScreenHeader title="Lancements" />
      <StatusMessage message="Lancements" />
    </Screen>
  );
}
