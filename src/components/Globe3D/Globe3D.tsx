'use dom';

import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';

import { Cartesian3, CesiumWidget, Color, ImageryLayer, SingleTileImageryProvider } from 'cesium';
import { useDOMImperativeHandle, type DOMImperativeFactory, type DOMProps } from 'expo/dom';
import { useRef, type Ref, type RefObject } from 'react';

import { styles } from '@/components/Globe3D/Globe3D.style';
import { Colors } from '@/designSystem/abstracts/colors';

export type GlobeCamera = {
  zoomIn(): void;
  zoomOut(): void;
  focusOn(latitude: number, longitude: number): void;
};

type Globe3DProps = {
  ref: Ref<GlobeCamera>;
  dom?: DOMProps;
};

type WidgetHolder = RefObject<CesiumWidget | null>;

const ZOOM_RATIO = 0.5;
const ZOOM_SECONDS = 0.4;
const FOCUS_HEIGHT = 3_000_000;
const USER_PIN = 'userPosition';
const PIN_SIZE = 12;
const NIGHT_TEXTURE = `${process.env.EXPO_BASE_URL}textures/earthNight.jpg`;

Object.assign(globalThis, {
  CESIUM_BASE_URL: `${process.env.EXPO_BASE_URL}cesium/`,
});

export default function Globe3D({ ref }: Globe3DProps) {
  const widgetHolder = useRef<CesiumWidget>(null);
  useDOMImperativeHandle(
    ref as Ref<DOMImperativeFactory>,
    () => createCamera(widgetHolder) as DOMImperativeFactory,
    [],
  );
  return (
    <div
      ref={(container: HTMLDivElement) => mountGlobe(container, widgetHolder)}
      style={styles.globe}
    />
  );
}

function mountGlobe(container: HTMLDivElement, widgetHolder: WidgetHolder) {
  const widget = new CesiumWidget(container, {
    baseLayer: ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(NIGHT_TEXTURE)),
    skyBox: false,
    skyAtmosphere: false,
    requestRenderMode: true,
  });
  widget.scene.backgroundColor = Color.fromCssColorString(Colors.backgroundDarker);
  widgetHolder.current = widget;
  return () => {
    widgetHolder.current = null;
    widget.destroy();
  };
}

function createCamera(widgetHolder: WidgetHolder): GlobeCamera {
  return {
    zoomIn: () => zoomCamera(widgetHolder, ZOOM_RATIO),
    zoomOut: () => zoomCamera(widgetHolder, -ZOOM_RATIO),
    focusOn: (latitude, longitude) => {
      pinUser(widgetHolder, latitude, longitude);
      focusCamera(widgetHolder, latitude, longitude);
    },
  };
}

function zoomCamera(widgetHolder: WidgetHolder, ratio: number) {
  const camera = widgetHolder.current?.camera;
  if (!camera) return;
  const distance = camera.positionCartographic.height * ratio;
  const offset = Cartesian3.multiplyByScalar(camera.directionWC, distance, new Cartesian3());
  camera.flyTo({
    destination: Cartesian3.add(camera.positionWC, offset, new Cartesian3()),
    orientation: { heading: camera.heading, pitch: camera.pitch, roll: camera.roll },
    duration: ZOOM_SECONDS,
  });
}

function focusCamera(widgetHolder: WidgetHolder, latitude: number, longitude: number) {
  widgetHolder.current?.camera.flyTo({
    destination: Cartesian3.fromDegrees(longitude, latitude, FOCUS_HEIGHT),
  });
}

function pinUser(widgetHolder: WidgetHolder, latitude: number, longitude: number) {
  const entities = widgetHolder.current?.entities;
  entities?.removeById(USER_PIN);
  entities?.add({
    id: USER_PIN,
    position: Cartesian3.fromDegrees(longitude, latitude),
    point: {
      pixelSize: PIN_SIZE,
      color: Color.fromCssColorString(Colors.accentGreen),
      outlineColor: Color.fromCssColorString(Colors.titleWhite),
      outlineWidth: 2,
    },
  });
}
