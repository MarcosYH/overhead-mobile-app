import { useEffect, useRef } from 'react';

import { Colors } from '@/design-system';

import type { GlobeViewProps } from './globe-types';
import { GLOBE_HTML, GlobeFrame, type GlobeTransport, useGlobe } from './use-globe';

const send: GlobeTransport<HTMLIFrameElement> = (frame, command, arg) =>
  frame?.contentWindow?.postMessage({ source: 'overhead-app', command, args: [arg] }, '*');

// react-native-webview does not exist in a browser: the page runs in an <iframe>.
export function GlobeView(props: GlobeViewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const globe = useGlobe(props, frame, send);
  const { receive } = globe;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { source?: string; data?: unknown } | null;
      if (event.source !== frame.current?.contentWindow || data?.source !== 'overhead-globe') return;
      if (typeof data.data === 'string') receive(data.data);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [receive]);

  return (
    <GlobeFrame globe={globe} style={props.style}>
      <iframe
        key={globe.reloadKey}
        ref={frame}
        title="Globe 3D"
        srcDoc={GLOBE_HTML}
        style={{ border: 0, width: '100%', height: '100%', display: 'block', background: Colors.background }}
      />
    </GlobeFrame>
  );
}
