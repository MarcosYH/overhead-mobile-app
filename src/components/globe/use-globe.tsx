import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Colors, KindColors, UserColor } from '@/design-system';

import { buildGlobeHtml } from './globe-html';
import { GlobeOverlay } from './globe-overlay';
import type { GlobeMessage, GlobeTrack, GlobeViewProps } from './globe-types';

// Functions exposed by the CesiumJS page as `window.overhead.<command>(arg)`.
export type GlobeCommand = 'update' | 'zoom' | 'view' | 'style';

export type GlobeTransport<T> = (target: T | null, command: GlobeCommand, arg: unknown) => void;

export const GLOBE_HTML = buildGlobeHtml({
  background: Colors.background,
  colors: { user: UserColor, ...KindColors },
  mapStyle: 'satellite',
});

const NO_TRACKS: GlobeTrack[] = [];

export function useGlobe<T>(props: GlobeViewProps, target: RefObject<T | null>, send: GlobeTransport<T>) {
  const { user, objects, tracks = NO_TRACKS, focusId, cameraHeightKm, recenterKey = 0, mapStyle = 'satellite' } = props;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const readyRef = useRef(false);
  const lastRecenter = useRef(recenterKey);
  const onSelect = useRef(props.onSelect);

  useEffect(() => {
    onSelect.current = props.onSelect;
  }, [props.onSelect]);

  useImperativeHandle(props.ref, () => ({
    zoom: (factor) => send(target.current, 'zoom', factor),
    view: (heightKm) => send(target.current, 'view', heightKm),
  }));

  useEffect(() => {
    if (ready) send(target.current, 'style', mapStyle);
  }, [ready, mapStyle, send, target]);

  useEffect(() => {
    if (!ready) return;
    const recenter = lastRecenter.current !== recenterKey;
    lastRecenter.current = recenterKey;
    send(target.current, 'update', { user, objects, tracks, focusId, cameraHeightKm, recenter });
  }, [ready, user, objects, tracks, focusId, cameraHeightKm, recenterKey, send, target]);

  const receive = useCallback((raw: string) => {
    let message: GlobeMessage;
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if (message.type === 'ready') {
      readyRef.current = true;
      setReady(true);
      setError(null);
    } else if (message.type === 'select' && message.id) {
      onSelect.current?.(message.id);
    } else if (message.type === 'error') {
      console.warn('[globe]', message.message);
      // Errors after the first render are not fatal: the globe keeps working.
      if (!readyRef.current) setError(message.message ?? 'Erreur du globe');
    }
  }, []);

  const retry = () => {
    readyRef.current = false;
    setReady(false);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  return { ready, error, setError, reloadKey, receive, retry };
}

type Globe = ReturnType<typeof useGlobe>;

export function GlobeFrame({ globe, style, children }: { globe: Globe; style?: ViewStyle; children: ReactNode }) {
  return (
    <View style={[styles.container, style]}>
      {children}
      <GlobeOverlay ready={globe.ready} error={globe.error} onRetry={globe.retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: Colors.background,
  },
});
