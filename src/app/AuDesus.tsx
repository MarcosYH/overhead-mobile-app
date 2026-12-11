import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import SatelliteCard from '@/components/SateliteCard';
import { fetchSatellites, type Satellite } from '@/services/celestrak';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  predictSatellite,
  type ObserverLocation,
  type SatellitePrediction,
} from '@/utils/satellite-predictions';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';


type SatelliteItem = {
  satellite: Satellite;
  prediction: SatellitePrediction;
};

export default function AuDessusScreen() {
  const [items, setItems] = useState<SatelliteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadSatellites() {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          throw new Error(
            'La localisation est nécessaire pour calculer les passages. Autorise-la dans les réglages de l’application.',
          );
        }

        const [satelliteList, location] = await Promise.all([
          fetchSatellites(),
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          }),
        ]);
        const calculatedAt = Date.now();
        const observer = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          altitudeMeters: location.coords.altitude,
        };
        const nextItems = satelliteList.map((satellite) => ({
          satellite,
          prediction: getPrediction(satellite, observer, calculatedAt),
        }));

        if (active) {
          setItems(nextItems);
          setNow(calculatedAt);
        }
      } catch (loadError: unknown) {
        if (active) {
          setError(
            getErrorMessage(loadError, 'Impossible de charger les satellites.'),
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSatellites();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ThemedView style={styles.container}>
      {loading ? (
        <View style={styles.message}>
          <ActivityIndicator color="#FF9F1A" />
          <ThemedText>Calcul des prochains passages…</ThemedText>
        </View>
      ) : error ? (
        <View style={styles.message}>
          <ThemedText>{error}</ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setLoading(true);
              setError(null);
              setReloadKey((key) => key + 1);
            }}
            style={styles.retryButton}
          >
            <ThemedText style={styles.retryText}>Réessayer</ThemedText>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={({ satellite }) => String(satellite.NORAD_CAT_ID)}
          renderItem={({ item }) => (
            <SatelliteCard
              satellite={item.satellite}
              prediction={item.prediction}
              now={now}
            />
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText type="title">Au-dessus</ThemedText>
              <ThemedText themeColor="textSecondary">
                Stations spatiales suivies par CelesTrak
              </ThemedText>
            </View>
          }
        />
      )}
    </ThemedView>
  );
}

function getPrediction(
  satellite: Satellite,
  observer: ObserverLocation,
  timestamp: number,
): SatellitePrediction {
  try {
    return predictSatellite(satellite, observer, timestamp);
  } catch (error: unknown) {
    return {
      altitudeKm: null,
      nextPassAt: null,
      error: getErrorMessage(error, 'Impossible de calculer les données orbitales.'),
    };
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 96,
  },
  header: {
    gap: 6,
    marginBottom: 16,
  },
  message: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});