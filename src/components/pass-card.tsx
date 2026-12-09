import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, DataRows, Radius, Spacing, Type } from '@/design-system';
import type { Reminder } from '@/lib';
import { cloudCoverAt, type CloudForecast, describeClouds } from '@/services';
import type { Pass } from '@/types';
import { cardinalName, formatDuration, formatPassDate } from '@/utils';

type Props = {
  name: string;
  pass: Pass | undefined;
  loading?: boolean;
  clouds: CloudForecast | null;
  now: number;
  reminder?: Reminder;
  onRemind: (pass: Pass) => Promise<string | null>;
  onCancelReminder: () => Promise<void>;
};

export function PassCard({ name, pass, loading, clouds, now, reminder, onRemind, onCancelReminder }: Props) {
  const [busy, setBusy] = useState(false);

  if (!pass) {
    return (
      <View style={styles.panel}>
        <Text style={styles.overline}>Prochain passage</Text>
        {loading ? (
          <ActivityIndicator color={Colors.ink} style={styles.loader} />
        ) : (
          <Text style={styles.text}>Aucun passage visible dans les 3 prochains jours.</Text>
        )}
      </View>
    );
  }

  const inProgress = pass.start.getTime() <= now;
  const cover = clouds ? cloudCoverAt(clouds, pass.maxAt) : null;
  const weather = cover !== null ? describeClouds(cover) : null;
  const reminded = !!reminder && reminder.passStart === pass.start.getTime();

  const toggleReminder = async () => {
    setBusy(true);
    try {
      if (reminded) await onCancelReminder();
      else {
        const error = await onRemind(pass);
        if (error) Alert.alert('Rappel impossible', error);
      }
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    { label: 'Quand', value: formatPassDate(pass.start) },
    { label: 'Hauteur max', value: `${Math.round(pass.maxElevationDeg)}°` },
    { label: 'Apparaît vers', value: cardinalName(pass.startAzimuthDeg) },
    ...(weather && cover !== null ? [{ label: 'Nuages', value: `${cover} % · ${weather.label}` }] : []),
  ];

  return (
    <View style={styles.panel}>
      <Text style={styles.overline}>{inProgress ? `${name} passe au-dessus de toi` : `Prochain passage · ${name}`}</Text>
      <Text style={styles.big}>
        {inProgress
          ? `encore ${formatDuration(pass.end.getTime() - now)}`
          : `dans ${formatDuration(pass.start.getTime() - now)}`}
      </Text>
      <DataRows rows={rows} />
      {!inProgress && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={toggleReminder}
          style={({ pressed }) => [styles.button, reminded && styles.buttonActive, pressed && styles.pressed]}>
          {busy ? (
            <ActivityIndicator color={reminded ? Colors.ink : Colors.paper} />
          ) : (
            <Text style={[styles.buttonLabel, reminded && styles.buttonLabelActive]}>
              {reminded ? 'Rappel programmé · annuler' : 'Me prévenir 10 min avant'}
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: Spacing.two,
  },
  overline: {
    ...Type.overline,
    color: Colors.inkLabel,
  },
  big: {
    ...Type.countdown,
    color: Colors.ink,
  },
  text: {
    ...Type.caption,
    color: Colors.ink,
  },
  loader: {
    alignSelf: 'flex-start',
  },
  button: {
    marginTop: Spacing.two,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.ink,
  },
  buttonActive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.ink,
  },
  buttonLabel: {
    ...Type.label,
    color: Colors.paper,
  },
  buttonLabelActive: {
    color: Colors.ink,
  },
  pressed: {
    opacity: 0.8,
  },
});
