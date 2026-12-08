import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Target = {
  azimuthDeg: number;
  color: string;
  label: string;
  /** Hollow marker when the target is below the horizon */
  aboveHorizon: boolean;
};

type Props = {
  /** Where the top of the phone points (null = no compass reading yet) */
  headingDeg: number | null;
  target?: Target;
  /** The phone points at the target: the top marker turns green */
  onTarget?: boolean;
  size?: number;
};

const CARDINALS = ['N', 'E', 'S', 'O'] as const;

/**
 * Real compass: the dial and its red/white needle turn with the phone so that N always points north.
 * The fixed marker at the top is where the phone points; the coloured dot on the rim is the target.
 */
export function CompassDial({ headingDeg, target, onTarget = false, size = 290 }: Props) {
  const rotation = headingDeg !== null ? -headingDeg : 0;
  const radius = size / 2;
  const needleLength = size * 0.62;
  const needleWidth = 16;

  return (
    <View style={[styles.wrapper, { width: size + 28, height: size + 28 }]}>
      {/* Fixed marker: direction of the top of the phone */}
      <View style={[styles.lubber, onTarget && { backgroundColor: Colors.success }]} />

      <View
        style={[
          styles.dial,
          { width: size, height: size, borderRadius: radius, transform: [{ rotate: `${rotation}deg` }] },
        ]}>
        {/* Graduations every 10°, longer every 30° */}
        {Array.from({ length: 36 }, (_, i) => (
          <View key={i} style={[styles.holder, { transform: [{ rotate: `${i * 10}deg` }] }]}>
            <View style={[styles.tick, i % 3 === 0 && styles.tickMajor]} />
          </View>
        ))}

        {CARDINALS.map((letter, i) => (
          <View key={letter} style={[styles.holder, { transform: [{ rotate: `${i * 90}deg` }] }]}>
            <Text
              style={[
                styles.cardinal,
                letter === 'N' && styles.north,
                // Letters stay upright whatever the dial rotation.
                { transform: [{ rotate: `${-(i * 90 + rotation)}deg` }] },
              ]}>
              {letter}
            </Text>
          </View>
        ))}

        {target && (
          <View style={[styles.holder, { transform: [{ rotate: `${target.azimuthDeg}deg` }] }]}>
            <View
              style={[
                styles.targetDot,
                {
                  backgroundColor: target.aboveHorizon ? target.color : Colors.background,
                  borderColor: target.color,
                },
              ]}
            />
          </View>
        )}

        {/* Needle: red half to the north, white half to the south */}
        <View style={[styles.needle, { width: needleWidth, height: needleLength }]}>
          <View
            style={[
              styles.needleHalf,
              {
                borderLeftWidth: needleWidth / 2,
                borderRightWidth: needleWidth / 2,
                borderBottomWidth: needleLength / 2,
                borderBottomColor: Colors.danger,
              },
            ]}
          />
          <View
            style={[
              styles.needleHalf,
              {
                borderLeftWidth: needleWidth / 2,
                borderRightWidth: needleWidth / 2,
                borderTopWidth: needleLength / 2,
                borderTopColor: Colors.text,
              },
            ]}
          />
        </View>
        <View style={styles.hub} />
      </View>

      {target && (
        <Text style={[styles.targetLabel, { color: target.color }]} numberOfLines={1}>
          {target.label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lubber: {
    position: 'absolute',
    top: 0,
    width: 4,
    height: 22,
    borderRadius: 2,
    backgroundColor: Colors.text,
    zIndex: 2,
  },
  dial: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  holder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  tick: {
    marginTop: 4,
    width: 1,
    height: 7,
    backgroundColor: Colors.textMuted,
  },
  tickMajor: {
    width: 2,
    height: 12,
    backgroundColor: Colors.textSecondary,
  },
  cardinal: {
    marginTop: 20,
    color: Colors.textSecondary,
    fontSize: 18,
    fontWeight: '700',
  },
  north: {
    color: Colors.danger,
  },
  targetDot: {
    marginTop: -12,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
  },
  needle: {
    position: 'absolute',
    alignItems: 'center',
  },
  needleHalf: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  hub: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.background,
    borderWidth: 3,
    borderColor: Colors.text,
  },
  targetLabel: {
    position: 'absolute',
    bottom: -4,
    fontSize: 12,
    fontWeight: '700',
  },
});
