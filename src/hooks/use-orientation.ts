import * as Location from 'expo-location';
import { DeviceMotion, Magnetometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type Orientation = {
  /** Where the top of the phone points, 0 = north (null until the first reading) */
  headingDeg: number | null;
  /** How much the top of the phone is raised above the horizon, 0 = flat, 90 = vertical */
  pitchDeg: number | null;
  /** Magnetic field strength (µT): far from 25–65 µT means metal or a magnet is nearby */
  fieldStrength: number | null;
  available: boolean;
};

/**
 * Phone orientation for the compass mode.
 * - heading: expo-location (magnetometer fused and calibrated by the OS, true north when possible)
 * - pitch: expo-sensors DeviceMotion
 * - interference check: expo-sensors Magnetometer
 */
export function useOrientation(enabled: boolean): Orientation {
  const [headingDeg, setHeading] = useState<number | null>(null);
  const [pitchDeg, setPitch] = useState<number | null>(null);
  const [fieldStrength, setField] = useState<number | null>(null);
  const [available, setAvailable] = useState(Platform.OS !== 'web');

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    (async () => {
      const [magnetometer, motion] = await Promise.all([
        Magnetometer.isAvailableAsync().catch(() => false),
        DeviceMotion.isAvailableAsync().catch(() => false),
      ]);
      if (cancelled) return;
      if (!magnetometer) {
        setAvailable(false);
        return;
      }

      try {
        const subscription = await Location.watchHeadingAsync((heading) => {
          const value = heading.trueHeading >= 0 ? heading.trueHeading : heading.magHeading;
          setHeading(value);
        });
        if (cancelled) subscription.remove();
        else cleanups.push(() => subscription.remove());
      } catch (error) {
        console.warn('[compass] heading', error);
      }

      Magnetometer.setUpdateInterval(500);
      const magnetSubscription = Magnetometer.addListener(({ x, y, z }) => {
        setField(Math.sqrt(x * x + y * y + z * z));
      });
      cleanups.push(() => magnetSubscription.remove());

      if (motion) {
        DeviceMotion.setUpdateInterval(100);
        const motionSubscription = DeviceMotion.addListener(({ rotation }) => {
          if (!rotation) return;
          const beta = (rotation.beta * 180) / Math.PI;
          setPitch(Math.max(-90, Math.min(90, beta)));
        });
        cleanups.push(() => motionSubscription.remove());
      }

      if (cancelled) cleanups.forEach((fn) => fn());
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [enabled]);

  return { headingDeg, pitchDeg, fieldStrength, available };
}
