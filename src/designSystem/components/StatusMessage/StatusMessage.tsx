import { ActivityIndicator, View } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Button } from '@/designSystem/components/Button/Button';
import { styles } from '@/designSystem/components/StatusMessage/StatusMessage.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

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
