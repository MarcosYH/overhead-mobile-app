import { ActivityIndicator, View } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Button } from '@/designSystem/components/button';
import { styles } from '@/designSystem/components/statusMessage.style';
import { Typography } from '@/designSystem/components/typography';

type StatusMessageProps = {
  message: string;
  loading?: boolean;
  action?: { label: string; onPress: () => void };
};

export function StatusMessage({ message, loading = false, action }: StatusMessageProps) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator color={Colors.textLighter} />}
      <Typography variant="body" color="textLight" style={styles.message}>
        {message}
      </Typography>
      {action && <Button {...action} />}
    </View>
  );
}
