import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

import { GLOBE_COLORS } from './globe-colors';
import { GlobeControls } from './globe-controls';
import { buildGlobeHtml, type MapStyle } from './globe-html';
import { GlobeOverlay } from './globe-overlay';
import type { GlobeMessage, GlobeViewProps } from './globe-types';

export type { GlobeHandle, GlobeObject, GlobeTrack } from './globe-types';

/**
 * Web version of the globe: react-native-webview does not exist in a browser,
 * so the same CesiumJS page runs in an <iframe> and talks through window.postMessage.
 */
export function GlobeView({
  user,
  objects,
  tracks = [],
  focusId,
  cameraHeightKm,
  recenterKey = 0,
  onSelect,
  showZoomControls = true,
  style,
  ref,
}: GlobeViewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const lastRecenter = useRef(recenterKey);
  const [mapStyle, setMapStyle] = useState<MapStyle>('map');
  const onSelectRef = useRef(onSelect);

  const html = useMemo(() => buildGlobeHtml({ background: Colors.background, colors: GLOBE_COLORS, mapStyle: 'map' }), []);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Messages coming from our iframe only.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const raw = event.data as { source?: string; data?: string } | null;
      if (raw?.source !== 'overhead-globe' || typeof raw.data !== 'string') return;
      try {
        const message = JSON.parse(raw.data) as GlobeMessage;
        if (message.type === 'ready') {
          setReady(true);
          setError(null);
        } else if (message.type === 'select' && message.id) {
          onSelectRef.current?.(message.id);
        } else if (message.type === 'error') {
          console.warn('[globe]', message.message);
          setError((current) => current ?? message.message ?? 'Erreur du globe');
        }
      } catch {
        // ignore malformed messages
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const run = (command: 'zoom' | 'view' | 'style', arg: number | string) =>
    frame.current?.contentWindow?.postMessage({ source: 'overhead-app', command, args: [arg] }, '*');

  // Applies the map style once the page is ready (and after a reload of the page).
  useEffect(() => {
    if (!ready) return;
    frame.current?.contentWindow?.postMessage({ source: 'overhead-app', command: 'style', args: [mapStyle] }, '*');
  }, [ready, mapStyle]);

  useImperativeHandle(ref, () => ({
    zoom: (factor) => run('zoom', factor),
    view: (heightKm) => run('view', heightKm),
  }));

  useEffect(() => {
    if (!ready) return;
    const recenter = lastRecenter.current !== recenterKey;
    lastRecenter.current = recenterKey;
    frame.current?.contentWindow?.postMessage(
      { source: 'overhead-app', payload: { user, objects, tracks, focusId, cameraHeightKm, recenter } },
      '*',
    );
  }, [ready, user, objects, tracks, focusId, cameraHeightKm, recenterKey]);

  return (
    <View style={[styles.container, style]}>
      <iframe
        key={reloadKey}
        ref={frame}
        title="Globe 3D"
        srcDoc={html}
        style={{ border: 0, width: '100%', height: '100%', display: 'block', background: Colors.background }}
      />
      {showZoomControls && ready && (
        <GlobeControls
          onZoom={(factor) => run('zoom', factor)}
          mapStyle={mapStyle}
          onToggleStyle={() => setMapStyle((s) => (s === 'map' ? 'satellite' : 'map'))}
        />
      )}
      <GlobeOverlay
        ready={ready}
        error={error}
        onRetry={() => {
          setError(null);
          setReady(false);
          setReloadKey((k) => k + 1);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: Colors.background,
  },
});
