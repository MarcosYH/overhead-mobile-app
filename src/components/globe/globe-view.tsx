import { useRef } from 'react';
import { WebView } from 'react-native-webview';

import { Colors } from '@/design-system';

import { CESIUM_BASE_URL } from './globe-html';
import type { GlobeViewProps } from './globe-types';
import { GLOBE_HTML, GlobeFrame, type GlobeTransport, useGlobe } from './use-globe';

const send: GlobeTransport<WebView> = (webView, command, arg) =>
  webView?.injectJavaScript(`window.overhead && window.overhead.${command}(${JSON.stringify(arg)}); true;`);

export function GlobeView(props: GlobeViewProps) {
  const webView = useRef<WebView>(null);
  const globe = useGlobe(props, webView, send);

  return (
    <GlobeFrame globe={globe} style={props.style}>
      <WebView
        key={globe.reloadKey}
        ref={webView}
        source={{ html: GLOBE_HTML, baseUrl: CESIUM_BASE_URL }}
        originWhitelist={['*']}
        onMessage={(event) => globe.receive(event.nativeEvent.data)}
        onError={() => globe.setError('Le globe nécessite une connexion internet.')}
        style={{ flex: 1, backgroundColor: Colors.background }}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        androidLayerType="hardware"
        setSupportMultipleWindows={false}
        // Android: the pinch zooms the globe, not the page.
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
      />
    </GlobeFrame>
  );
}
