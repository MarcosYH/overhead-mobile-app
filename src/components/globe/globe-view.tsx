import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { Colors } from '@/constants/theme';

import { GLOBE_COLORS } from './globe-colors';
import { GlobeControls } from './globe-controls';
import { buildGlobeHtml, type MapStyle, CESIUM_BASE_URL } from './globe-html';
import { GlobeOverlay } from './globe-overlay';
import type { GlobeMessage, GlobeViewProps } from './globe-types';

export type { GlobeHandle, GlobeObject, GlobeTrack } from './globe-types';

/** 3D globe: CesiumJS (from a CDN) inside a WebView, driven from React Native. */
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
  const webView = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const lastRecenter = useRef(recenterKey);
  const [mapStyle, setMapStyle] = useState<MapStyle>('map');

  const html = useMemo(() => buildGlobeHtml({ background: Colors.background, colors: GLOBE_COLORS, mapStyle: 'map' }), []);

  const run = (command: 'zoom' | 'view' | 'style', arg: number | string) =>
    webView.current?.injectJavaScript(`window.overhead && window.overhead.${command}(${JSON.stringify(arg)}); true;`);

  // Applies the map style once the page is ready (and after a reload of the page).
  useEffect(() => {
    if (!ready) return;
    webView.current?.injectJavaScript(`window.overhead && window.overhead.style(${JSON.stringify(mapStyle)}); true;`);
  }, [ready, mapStyle]);

  useImperativeHandle(ref, () => ({
    zoom: (factor) => run('zoom', factor),
    view: (heightKm) => run('view', heightKm),
  }));

  useEffect(() => {
    if (!ready) return;
    const recenter = lastRecenter.current !== recenterKey;
    lastRecenter.current = recenterKey;
    const payload = JSON.stringify({ user, objects, tracks, focusId, cameraHeightKm, recenter });
    webView.current?.injectJavaScript(`window.overhead && window.overhead.update(${payload}); true;`);
  }, [ready, user, objects, tracks, focusId, cameraHeightKm, recenterKey]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as GlobeMessage;
      if (message.type === 'ready') {
        setReady(true);
        setError(null);
      } else if (message.type === 'select' && message.id) {
        onSelect?.(message.id);
      } else if (message.type === 'error') {
        console.warn('[globe]', message.message);
        if (!ready) setError(message.message ?? 'Erreur du globe');
      }
    } catch {
      // ignore malformed messages
    }
  };

  return (
    <View style={[styles.container, style]}>
      <WebView
        key={reloadKey}
        ref={webView}
        source={{ html, baseUrl: CESIUM_BASE_URL }}
        originWhitelist={['*']}
        onMessage={onMessage}
        onError={() => setError('Le globe nécessite une connexion internet.')}
        style={styles.webview}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        androidLayerType="hardware"
        setSupportMultipleWindows={false}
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
  webview: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
