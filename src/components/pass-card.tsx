import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, KindColors, Radius, Spacing } from '@/constants/theme';
import type { Reminder } from '@/services/notifications';
import { cloudCoverAt, describeClouds, type CloudForecast } from '@/services/weather';
import type { Pass } from '@/types/sky';
import { formatDuration, formatPassDate, formatTime } from '@/utils/format';
import { cardinalName, cardinalShort } from '@/utils/geo';

import { Icon } from './icon';

type Props = {
  /** "l’ISS", "STARLINK-3051"… */
  name: string;
  pass: Pass | undefined;
  /** Still computing the passes */
  loading?: boolean;
  clouds: CloudForecast | null;
  now: number;
  reminder?: Reminder;
  onRemind: (pass: Pass) => Promise<string | null>;
  onCancelReminder: () => Promise<void>;
  /** One-line version, used under the globe to leave it the most room */
  compact?: boolean;
};

/** "Prochain passage de l’ISS dans 12 min · nuages 10 %" + "Me prévenir" button. */
export function PassCard({ name, pass, loading, clouds, now, reminder, onRemind, onCancelReminder, compact }: Props) {
  const [busy, setBusy] = useState(false);

  if (!pass) {
    return (
      <View style={[styles.card, compact && styles.cardCompact]}>
        <Text style={styles.title}>Prochain passage · {name}</Text>
        {loading ? (
          <ActivityIndicator color={Colors.text} style={styles.loader} />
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
  const countdown = inProgress
    ? `encore ${formatDuration(pass.end.getTime() - now)}`
    : `dans ${formatDuration(pass.start.getTime() - now)}`;
  const title = inProgress ? `${capitalize(name)} passe au-dessus de toi` : `Prochain passage · ${name}`;

  const toggleReminder = async () => {
    setBusy(true);
    try {
      if (reminded) {
        await onCancelReminder();
      } else {
        const error = await onRemind(pass);
        if (error) Alert.alert('Rappel impossible', error);
      }
    } finally {
      setBusy(false);
    }
  };

  if (compact) {
    return (
      <View style={[styles.card, styles.cardCompact, styles.row]}>
        <View style={styles.flex}>
          <View style={styles.titleRow}>
            <View style={[styles.dot, { backgroundColor: KindColors.iss }]} />
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>
          <Text style={styles.compactBig}>{countdown}</Text>
          <Text style={styles.text} numberOfLines={1}>
            {formatTime(pass.start)} · {Math.round(pass.maxElevationDeg)}° · {cardinalShort(pass.startAzimuthDeg)}
            {weather && cover !== null ? ` · nuages ${cover} %` : ''}
          </Text>
        </View>
        {!inProgress && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={reminded ? 'Annuler le rappel' : 'Me prévenir 10 minutes avant'}
            disabled={busy}
            onPress={toggleReminder}
            style={({ pressed }) => [styles.roundButton, reminded && styles.roundButtonActive, pressed && styles.pressed]}>
            {busy ? (
              <ActivityIndicator color={reminded ? Colors.text : Colors.onAccent} />
            ) : (
              <Icon name={reminded ? 'bellSlash' : 'bell'} size={18} color={reminded ? Colors.text : Colors.onAccent} />
            )}
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <View style={[styles.dot, { backgroundColor: KindColors.iss }]} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.big}>{countdown}</Text>
      <Text style={styles.text}>
        {formatPassDate(pass.start)} · monte jusqu’à {Math.round(pass.maxElevationDeg)}°, apparaît vers{' '}
        {cardinalName(pass.startAzimuthDeg)}
      </Text>
      {weather && cover !== null && (
        <View style={styles.weather}>
          <Icon name="cloud" size={14} color={weather.visible ? Colors.success : Colors.warning} />
          <Text style={[styles.weatherText, { color: weather.visible ? Colors.success : Colors.warning }]}>
            Nuages {cover} % ({weather.label}) : {weather.visible ? 'passage visible' : 'risque de ne rien voir'}
          </Text>
        </View>
      )}
      {!inProgress && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={toggleReminder}
          style={({ pressed }) => [styles.button, reminded && styles.buttonActive, pressed && styles.pressed]}>
          {busy ? (
            <ActivityIndicator color={reminded ? Colors.text : Colors.onAccent} />
          ) : (
            <>
              <Icon name={reminded ? 'bellSlash' : 'bell'} size={15} color={reminded ? Colors.text : Colors.onAccent} />
              <Text style={[styles.buttonText, reminded && styles.buttonTextActive]}>
                {reminded ? 'Rappel programmé · annuler' : 'Me prévenir 10 min avant'}
              </Text>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.one,
    padding: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  cardCompact: {
    paddingVertical: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  title: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    flexShrink: 1,
  },
  big: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  compactBig: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  text: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  loader: {
    alignSelf: 'flex-start',
    marginTop: Spacing.two,
  },
  weather: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  weatherText: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  button: {
    marginTop: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 46,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
  },
  buttonActive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonText: {
    color: Colors.onAccent,
    fontWeight: '700',
    fontSize: 15,
  },
  buttonTextActive: {
    color: Colors.text,
  },
  roundButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },
  roundButtonActive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pressed: {
    opacity: 0.8,
  },
});
