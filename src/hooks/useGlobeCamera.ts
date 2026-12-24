import { useReducer, useRef } from 'react';

import type { GlobeCamera } from '@/components/Globe3D/Globe3D';
import { useUserPosition } from '@/hooks/useUserPosition';

export function useGlobeCamera() {
  const cameraRef = useRef<GlobeCamera>(null);
  const [cameraLinks, linkCamera] = useReducer(countLink, 0);
  const findPosition = useUserPosition();
  const focusUser = async () => {
    const coords = await findPosition();
    if (coords) cameraRef.current?.focusOn?.(coords.latitude, coords.longitude);
  };
  const zoomIn = () => cameraRef.current?.zoomIn?.();
  const zoomOut = () => cameraRef.current?.zoomOut?.();
  return { cameraRef, cameraLinks, linkCamera, focusUser, zoomIn, zoomOut };
}

function countLink(links: number) {
  return links + 1;
}
