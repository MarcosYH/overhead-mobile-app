'use dom';

import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';

import {
  BillboardCollection,
  type Camera,
  Cartesian3,
  CesiumWidget,
  Color,
  EasingFunction,
  ImageryLayer,
  Material,
  Math as CesiumMath,
  Matrix4,
  type Polyline,
  PolylineCollection,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  type Scene,
  SingleTileImageryProvider,
  Transforms,
} from 'cesium';
import { useDOMImperativeHandle, type DOMImperativeFactory, type DOMProps } from 'expo/dom';
import { useCallback, useEffect, useRef, type Ref, type RefObject } from 'react';

import { styles } from '@/components/Globe3D/Globe3D.style';
import { noradIdOf, type TrackedObject } from '@/data/trackedObject';
import { Colors } from '@/designSystem/abstracts/colors';
import { CesiumConverter, type CesiumMarker } from '@/orbit/cesiumConverter';
import { OrbitCalculator } from '@/orbit/orbitCalculator';

export type GlobeCamera = {
  zoomIn(): void;
  zoomOut(): void;
  focusOn(latitude: number, longitude: number): void;
};

type Globe3DProps = {
  ref: Ref<GlobeCamera>;
  objects: TrackedObject[];
  selectedId: number | null;
  onSelect: (noradId: number | null) => void;
  dom?: DOMProps;
};

type WidgetHolder = RefObject<CesiumWidget | null>;
type MarkersHolder = RefObject<BillboardCollection | null>;
type FocusLayer = {
  noradId: number;
  tone: Color;
  polyline: Polyline;
};
type FocusState = {
  coming?: FocusLayer;
  leaving?: FocusLayer;
  progress: number;
};
type FocusHolder = RefObject<FocusState>;
type OrbitHolder = RefObject<PolylineCollection | null>;
type CameraFlight = Parameters<Camera['flyTo']>[0];
type ViewHolder = RefObject<CameraFlight | null>;

const ZOOM_RATIO = 0.5;
const ZOOM_SECONDS = 0.4;
const FOCUS_HEIGHT = 3_000_000;
const USER_PIN = 'userPosition';
const PIN_SIZE = 12;
const MARKER_MIN_SIZE = 20;
const MARKER_MAX_SIZE = 30;
const FOCUS_SCALE = 1.8;
const NEAR_HEIGHT = 1_000_000;
const FAR_HEIGHT = 30_000_000;
const ZOOM_SENSITIVITY = 0.01;
const FLIGHT_DISTANCE = 2_500_000;
const FLIGHT_SHIFT_RATIO = 0.15;
const FLIGHT_OFFSET = new Cartesian3(0, -FLIGHT_DISTANCE * FLIGHT_SHIFT_RATIO, FLIGHT_DISTANCE);
const ORBIT_WIDTH = 2;
const FOCUS_FADE_MS = 900;
const NIGHT_TEXTURE = `${process.env.EXPO_BASE_URL}textures/earthNight.jpg`;

Object.assign(globalThis, {
  CESIUM_BASE_URL: `${process.env.EXPO_BASE_URL}cesium/`,
});

export default function Globe3D({ ref, objects, selectedId, onSelect }: Globe3DProps) {
  const widgetHolder = useRef<CesiumWidget>(null);
  const markersHolder = useRef<BillboardCollection>(null);
  const orbitHolder = useRef<PolylineCollection>(null);
  const homeHolder = useRef<CameraFlight>(null);
  const focusHolder = useRef<FocusState>({ progress: 1 });
  const mountRef = useCallback(
    (container: HTMLDivElement) =>
      mountGlobe(container, widgetHolder, markersHolder, orbitHolder, focusHolder),
    [],
  );
  useDOMImperativeHandle(
    ref as Ref<DOMImperativeFactory>,
    () => createCamera(widgetHolder) as DOMImperativeFactory,
    [],
  );
  useEffect(() => {
    const scene = widgetHolder.current?.scene;
    const markers = markersHolder.current;
    if (!scene || !markers) return;
    const positions = new OrbitCalculator().geodeticPositions(objects, new Date());
    renderMarkers(markers, new CesiumConverter().markerBatch(positions));
    paintMarkers(scene, markers, focusHolder.current);
  }, [objects]);
  useEffect(() => {
    const widget = widgetHolder.current;
    const orbit = orbitHolder.current;
    const markers = markersHolder.current;
    if (!widget || !orbit || !markers) return;
    const tracked = objects.find((candidate) => noradIdOf(candidate) === selectedId);
    const focus = focusHolder.current;
    shiftFocus(focus, orbit, tracked);
    aimCamera(widget.camera, homeHolder, tracked);
    return playFocus(
      (progress) => paintFocus(widget.scene, markers, orbit, focus, progress),
      focus.progress,
    );
  }, [objects, selectedId]);
  useEffect(() => {
    const widget = widgetHolder.current;
    if (!widget) return;
    return listenPicks(widget, onSelect);
  }, [onSelect]);
  return <div ref={mountRef} style={styles.globe} />;
}

function mountGlobe(
  container: HTMLDivElement,
  widgetHolder: WidgetHolder,
  markersHolder: MarkersHolder,
  orbitHolder: OrbitHolder,
  focusHolder: FocusHolder,
) {
  const widget = new CesiumWidget(container, {
    baseLayer: ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(NIGHT_TEXTURE)),
    skyBox: false,
    skyAtmosphere: false,
    requestRenderMode: true,
  });
  widget.scene.backgroundColor = Color.fromCssColorString(Colors.backgroundDarker);
  widgetHolder.current = widget;
  const markers = widget.scene.primitives.add(new BillboardCollection());
  markersHolder.current = markers;
  orbitHolder.current = widget.scene.primitives.add(new PolylineCollection());
  const stopSizing = listenZoom(widget.scene, markers, focusHolder);
  return () => {
    stopSizing();
    widgetHolder.current = null;
    markersHolder.current = null;
    orbitHolder.current = null;
    widget.destroy();
  };
}

function listenZoom(scene: Scene, markers: BillboardCollection, focusHolder: FocusHolder) {
  scene.camera.percentageChanged = ZOOM_SENSITIVITY;
  return scene.camera.changed.addEventListener(() =>
    paintMarkers(scene, markers, focusHolder.current),
  );
}

function renderMarkers(collection: BillboardCollection, markers: CesiumMarker[]) {
  collection.removeAll();
  markers.forEach((marker) => collection.add(marker));
}

function paintMarkers(scene: Scene, collection: BillboardCollection, focus: FocusState) {
  const ratio = zoomRatio(scene.camera.positionCartographic.height);
  const size = CesiumMath.lerp(MARKER_MIN_SIZE, MARKER_MAX_SIZE, ratio);
  const focusSize = MARKER_MAX_SIZE * FOCUS_SCALE;
  const crowdAlpha = 1 - focusPresence(focus);
  for (let index = 0; index < collection.length; index++) {
    const marker = collection.get(index);
    const markerPixels = CesiumMath.lerp(size, focusSize, focusWeight(focus, marker.id));
    const markerAlpha = isFocusMarker(focus, marker.id) ? 1 : crowdAlpha;
    marker.width = markerPixels;
    marker.height = markerPixels;
    marker.color = Color.WHITE.withAlpha(markerAlpha);
    marker.show = markerAlpha > 0;
  }
  scene.requestRender();
}

function zoomRatio(height: number) {
  return CesiumMath.clamp((height - NEAR_HEIGHT) / (FAR_HEIGHT - NEAR_HEIGHT), 0, 1);
}

function focusWeight(focus: FocusState, noradId: number) {
  const eased = EasingFunction.CUBIC_OUT(focus.progress);
  if (noradId === focus.coming?.noradId) return eased;
  if (noradId === focus.leaving?.noradId) return 1 - eased;
  return 0;
}

function focusPresence(focus: FocusState) {
  const eased = EasingFunction.CUBIC_OUT(focus.progress);
  if (focus.coming && focus.leaving) return 1;
  if (focus.coming) return eased;
  if (focus.leaving) return 1 - eased;
  return 0;
}

function isFocusMarker(focus: FocusState, noradId: number) {
  return noradId === focus.coming?.noradId || noradId === focus.leaving?.noradId;
}

function shiftFocus(focus: FocusState, orbit: PolylineCollection, tracked?: TrackedObject) {
  const layer = tracked && focusLayer(orbit, tracked);
  if (layer?.noradId === focus.coming?.noradId) {
    removeLayer(orbit, focus.coming);
    focus.coming = layer;
    return;
  }
  removeLayer(orbit, focus.leaving);
  focus.leaving = focus.coming;
  focus.coming = layer;
  focus.progress = 0;
}

function focusLayer(orbit: PolylineCollection, tracked: TrackedObject): FocusLayer {
  const path = new OrbitCalculator().orbitPath(tracked, new Date());
  const line = new CesiumConverter().orbitLine(tracked.kind, path);
  const polyline = orbit.add({
    positions: line.positions,
    width: ORBIT_WIDTH,
    material: Material.fromType('PolylineDash', { color: line.color }),
  });
  return { noradId: noradIdOf(tracked), tone: line.color, polyline };
}

function removeLayer(orbit: PolylineCollection, layer?: FocusLayer) {
  if (layer) orbit.remove(layer.polyline);
}

function playFocus(paint: (progress: number) => void, fromProgress: number) {
  const startTime = performance.now() - fromProgress * FOCUS_FADE_MS;
  let handle = 0;
  const step = (time: number) => {
    const progress = CesiumMath.clamp((time - startTime) / FOCUS_FADE_MS, 0, 1);
    paint(progress);
    if (progress < 1) handle = requestAnimationFrame(step);
  };
  step(performance.now());
  return () => cancelAnimationFrame(handle);
}

function paintFocus(
  scene: Scene,
  markers: BillboardCollection,
  orbit: PolylineCollection,
  focus: FocusState,
  progress: number,
) {
  focus.progress = progress;
  paintMarkers(scene, markers, focus);
  fadeOrbit(focus, focus.coming);
  fadeOrbit(focus, focus.leaving);
  if (progress === 1) dropLeaving(orbit, focus);
}

function fadeOrbit(focus: FocusState, layer?: FocusLayer) {
  if (!layer) return;
  const alpha = layer.tone.alpha * focusWeight(focus, layer.noradId);
  layer.polyline.material.uniforms.color = layer.tone.withAlpha(alpha);
}

function dropLeaving(orbit: PolylineCollection, focus: FocusState) {
  removeLayer(orbit, focus.leaving);
  focus.leaving = undefined;
}

function aimCamera(camera: Camera, homeHolder: ViewHolder, tracked?: TrackedObject) {
  if (tracked) {
    homeHolder.current ??= cameraView(camera);
    flyToObject(camera, tracked);
    return;
  }
  if (homeHolder.current) flyCamera(camera, homeHolder.current, Matrix4.IDENTITY);
  homeHolder.current = null;
}

function flyToObject(camera: Camera, tracked: TrackedObject) {
  const positions = new OrbitCalculator().geodeticPositions([tracked], new Date());
  const [marker] = new CesiumConverter().markerBatch(positions);
  if (!marker) return;
  const frame = Transforms.eastNorthUpToFixedFrame(marker.position);
  const flight = {
    destination: Matrix4.multiplyByPoint(frame, FLIGHT_OFFSET, new Cartesian3()),
    orientation: { heading: 0, pitch: -CesiumMath.PI_OVER_TWO, roll: 0 },
  };
  flyCamera(camera, flight, frame);
}

function flyCamera(camera: Camera, flight: CameraFlight, endFrame: Matrix4) {
  camera.lookAtTransform(Matrix4.IDENTITY);
  camera.flyTo({ ...flight, complete: () => camera.lookAtTransform(endFrame) });
}

function cameraView(camera: Camera): CameraFlight {
  return {
    destination: Cartesian3.clone(camera.positionWC),
    orientation: {
      direction: Cartesian3.clone(camera.directionWC),
      up: Cartesian3.clone(camera.upWC),
    },
  };
}

function listenPicks(widget: CesiumWidget, onSelect: Globe3DProps['onSelect']) {
  const handler = new ScreenSpaceEventHandler(widget.scene.canvas);
  handler.setInputAction(
    (click: ScreenSpaceEventHandler.PositionedEvent) =>
      onSelect(pickedId(widget.scene.pick(click.position))),
    ScreenSpaceEventType.LEFT_CLICK,
  );
  return () => handler.destroy();
}

function pickedId(picked: { id?: unknown } | undefined) {
  return typeof picked?.id === 'number' ? picked.id : null;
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
  const offset = Cartesian3.multiplyByScalar(zoomVector(camera), ratio, new Cartesian3());
  const flight = {
    ...cameraView(camera),
    destination: Cartesian3.add(camera.positionWC, offset, new Cartesian3()),
    duration: ZOOM_SECONDS,
  };
  flyCamera(camera, flight, Matrix4.clone(camera.transform));
}

function zoomVector(camera: Camera) {
  if (Matrix4.equals(camera.transform, Matrix4.IDENTITY)) {
    const height = camera.positionCartographic.height;
    return Cartesian3.multiplyByScalar(camera.directionWC, height, new Cartesian3());
  }
  const toTarget = Cartesian3.negate(camera.position, new Cartesian3());
  return Matrix4.multiplyByPointAsVector(camera.transform, toTarget, new Cartesian3());
}

function focusCamera(widgetHolder: WidgetHolder, latitude: number, longitude: number) {
  const camera = widgetHolder.current?.camera;
  if (!camera) return;
  const flight = { destination: Cartesian3.fromDegrees(longitude, latitude, FOCUS_HEIGHT) };
  flyCamera(camera, flight, Matrix4.IDENTITY);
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
