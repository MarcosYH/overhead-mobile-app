import { View } from 'react-native';

import { styles } from '@/components/launchBadges/launchBadges.style';
import { Badge } from '@/designSystem/components/Badge/Badge';
import type { Launch } from '@/utils/launchParser';
import { launchStatus } from '@/utils/launchFormat';

export function LaunchBadges({ launch }: { launch: Launch }) {
  return (
    <View style={styles.row}>
      <Badge {...launchStatus(launch.status)} />
      {launch.live && <Badge label="En direct" color="accentOrange" />}
    </View>
  );
}
