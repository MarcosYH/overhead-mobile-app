'use dom';

import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';

import {
  CallbackPositionProperty,
  type Camera,
  Cartesian3,
  CesiumWidget,
  Color,
  EasingFunction,
  HeadingPitchRange,
  ImageryLayer,
  Material,
  Math as CesiumMath,
  Matrix3,
  Matrix4,
  PointPrimitiveCollection,
  type Polyline,
  PolylineCollection,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  type Scene,
  SingleTileImageryProvider,
} from 'cesium';
import { useDOMImperativeHandle, type DOMImperativeFactory, type DOMProps } from 'expo/dom';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from 'react';

import { liftStyle, styles } from '@/components/Globe3D/Globe3D.style';
import { DEFAULT_CRITERIA } from '@/constants/globeFilters';
import { Colors } from '@/designSystem/abstracts/colors';
import { CesiumConverter, type MovingDot } from '@/utils/cesiumConverter';
import { OrbitCalculator, type Observer } from '@/utils/orbitCalculator';
import {
  noradIdOf,
  type CategoryCounts,
  type CategorySelection,
  type TrackedObject,
  type TrackedObjectCategory,
} from '@/utils/trackedObjects';

export type ObjectScope = 'everything' | 'nearby' | 'lowOrbit' | 'mediumOrbit' | 'highOrbit';

export type FilterCriteria = {
  categories: CategorySelection;
  scope: ObjectScope;
  observer: Observer | null;
};

export type GlobeCamera = {
  zoomIn(): void;
  zoomOut(): void;
  focusOn(latitude: number, longitude: number): void;
  selectObject(noradId: number | null): void;
  applyFilters(criteria: FilterCriteria): void;
};

type Globe3DProps = {
  ref: Ref<GlobeCamera>;
  objects: TrackedObject[];
  onSelect: (noradId: number | null) => void;
  onCounts: (counts: CategoryCounts) => void;
  onReady: () => void;
  dom?: DOMProps;
};

type WidgetHolder = RefObject<CesiumWidget | null>;
type MarkersHolder = RefObject<PointPrimitiveCollection | null>;
type OrbitBand = Extract<ObjectScope, 'lowOrbit' | 'mediumOrbit' | 'highOrbit'>;
type GlobeDot = MovingDot & {
  category: TrackedObjectCategory;
  band: OrbitBand;
  matching: boolean;
};
type DotIndex = Map<number, GlobeDot>;
type DotFilter = {
  criteria: FilterCriteria;
  nearbyIds: Set<number>;
};
type FilterHolder = RefObject<DotFilter>;
type DotsPlacement = {
  markers: PointPrimitiveCollection;
  dots: DotIndex;
  objects: TrackedObject[];
  filter: FilterHolder;
  paint: () => void;
  timer: number;
};
type FocusLayer = {
  noradId: number;
  tone: Color;
  polyline: Polyline;
  drawnAt: Date;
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
const ZOOM_MIN_DISTANCE = 300_000;
const ZOOM_MAX_DISTANCE = 150_000_000;
const FOCUS_HEIGHT = 3_000_000;
const USER_PIN = 'userPosition';
const PIN_SIZE = 12;
const MARKER_MIN_SIZE = 4;
const MARKER_MAX_SIZE = 6;
const FOCUS_SCALE = 1.8;
const NEAR_HEIGHT = 1_000_000;
const FAR_HEIGHT = 30_000_000;
const ZOOM_SENSITIVITY = 0.01;
const PICK_SIZE = 24;
const WINDOW_MS = 3_600_000;
const ROLL_LEAD_MS = 300_000;
const BATCH_SIZE = 500;
const SLICE_RATIO = 0.2;
const LERP_SCRATCH = new Cartesian3();
const ALPHA_SCRATCH = new Color();
const TURN_SCRATCH = new Matrix3();
const FLIGHT_DISTANCE = 2_500_000;
const FLIGHT_SHIFT_RATIO = 0.15;
const FLIGHT_OFFSET = new Cartesian3(0, -FLIGHT_DISTANCE * FLIGHT_SHIFT_RATIO, FLIGHT_DISTANCE);
const FOCUS_VIEW = new HeadingPitchRange(
  0,
  -Math.atan2(1, FLIGHT_SHIFT_RATIO),
  FLIGHT_DISTANCE * Math.hypot(1, FLIGHT_SHIFT_RATIO),
);
const FOCUS_TARGET = 'focusTarget';
const ORBIT_WIDTH = 2;
const FOCUS_FADE_MS = 900;
const LOW_ORBIT_CEILING = 2_000;
const HIGH_ORBIT_FLOOR = 35_000;
const NEARBY_RECHECK_MS = 60_000;
const NIGHT_TEXTURE = `${process.env.EXPO_BASE_URL}textures/earthNight.jpg`;

Object.assign(globalThis, {
  CESIUM_BASE_URL: `${process.env.EXPO_BASE_URL}cesium/`,
});

export default function Globe3D({ ref, objects, onSelect, onCounts, onReady }: Globe3DProps) {
  const widgetHolder = useRef<CesiumWidget>(null);
  const markersHolder = useRef<PointPrimitiveCollection>(null);
  const dotsHolder = useRef<DotIndex>(new Map());
  const filterHolder = useRef<DotFilter>({ criteria: DEFAULT_CRITERIA, nearbyIds: new Set() });
  const orbitHolder = useRef<PolylineCollection>(null);
  const homeHolder = useRef<CameraFlight>(null);
  const focusHolder = useRef<FocusState>({ progress: 1 });
  const creditHolder = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [criteria, setCriteria] = useState<FilterCriteria>(DEFAULT_CRITERIA);
  const mountRef = useCallback(
    (container: HTMLDivElement) =>
      mountGlobe(
        container,
        creditHolder,
        widgetHolder,
        markersHolder,
        dotsHolder.current,
        orbitHolder,
        focusHolder,
      ),
    [],
  );
  useDOMImperativeHandle(
    ref as Ref<DOMImperativeFactory>,
    () => createCamera(widgetHolder, setSelectedId, setCriteria) as unknown as DOMImperativeFactory,
    [],
  );
  const announceReady = useEffectEvent(() => onReady());
  useEffect(() => {
    announceReady();
  }, []);
  const dataKey = objects.map(({ record }) => record.NORAD_CAT_ID + record.EPOCH).join();
  const paintDots = useEffectEvent(() => {
    const scene = widgetHolder.current?.scene;
    if (!scene) return;
    paintMarkers(scene, dotsHolder.current, focusHolder.current);
    onCounts(countDots(dotsHolder.current));
  });
  const playObjects = useEffectEvent(() => {
    const markers = markersHolder.current;
    if (!markers) return;
    return playDots({
      markers,
      dots: dotsHolder.current,
      objects,
      filter: filterHolder,
      paint: () => paintDots(),
      timer: 0,
    });
  });
  useEffect(() => playObjects(), [dataKey]);
  const filterDots = useEffectEvent(() => {
    const dots = dotsHolder.current;
    filterHolder.current = { criteria, nearbyIds: overheadIds(criteria, objects) };
    matchDots(dots, filterHolder.current);
    paintDots();
    if (selectedId !== null && dots.get(selectedId)?.matching === false) onSelect(null);
  });
  useEffect(() => {
    filterDots();
    if (criteria.scope !== 'nearby') return;
    const timer = window.setInterval(() => filterDots(), NEARBY_RECHECK_MS);
    return () => clearInterval(timer);
  }, [criteria, dataKey]);
  const focusObject = useEffectEvent(() => {
    const widget = widgetHolder.current;
    const orbit = orbitHolder.current;
    if (!widget || !orbit) return;
    const tracked = objects.find((candidate) => noradIdOf(candidate) === selectedId);
    const focus = focusHolder.current;
    const dots = dotsHolder.current;
    shiftFocus(focus, orbit, new Date(), tracked);
    aimCamera(widget, homeHolder, dots, tracked);
    return playFocus(
      (progress) => paintFocus(widget.scene, dots, orbit, focus, progress),
      focus.progress,
    );
  });
  useEffect(() => focusObject(), [selectedId]);
  useEffect(() => {
    const widget = widgetHolder.current;
    if (!widget) return;
    return listenPicks(widget, onSelect);
  }, [onSelect]);
  return (
    <>
      <div ref={creditHolder} style={styles.credits} />
      <div
        ref={mountRef}
        style={{ ...styles.globe, ...liftStyle(selectedId !== null) }}
      />
    </>
  );
}

function mountGlobe(
  container: HTMLDivElement,
  creditHolder: RefObject<HTMLDivElement | null>,
  widgetHolder: WidgetHolder,
  markersHolder: MarkersHolder,
  dots: DotIndex,
  orbitHolder: OrbitHolder,
  focusHolder: FocusHolder,
) {
  const widget = new CesiumWidget(container, {
    creditContainer: creditHolder.current ?? undefined,
    baseLayer: ImageryLayer.fromProviderAsync(SingleTileImageryProvider.fromUrl(NIGHT_TEXTURE)),
    skyBox: false,
    skyAtmosphere: false,
    requestRenderMode: false,
    msaaSamples: 1,
  });
  widget.scene.backgroundColor = Color.fromCssColorString(Colors.backgroundDarker);
  widget.scene.globe.showGroundAtmosphere = false;
  widget.scene.fog.enabled = false;
  widget.scene.screenSpaceCameraController.maximumZoomDistance = ZOOM_MAX_DISTANCE;
  widgetHolder.current = widget;
  const markers = widget.scene.primitives.add(new PointPrimitiveCollection());
  markersHolder.current = markers;
  const orbit = widget.scene.primitives.add(new PolylineCollection());
  orbitHolder.current = orbit;
  const stopSizing = listenZoom(widget.scene, dots, focusHolder);
  const stopMoving = listenFrames(widget.scene, markers, dots);
  const stopTurning = listenTurns(widget.scene, orbit, focusHolder);
  return () => {
    stopSizing();
    stopMoving();
    stopTurning();
    widgetHolder.current = null;
    markersHolder.current = null;
    orbitHolder.current = null;
    widget.destroy();
  };
}

function listenZoom(scene: Scene, dots: DotIndex, focusHolder: FocusHolder) {
  scene.camera.percentageChanged = ZOOM_SENSITIVITY;
  return scene.camera.changed.addEventListener(() =>
    paintMarkers(scene, dots, focusHolder.current),
  );
}

function listenFrames(scene: Scene, markers: PointPrimitiveCollection, dots: DotIndex) {
  let cursor = 0;
  return scene.preUpdate.addEventListener(() => {
    cursor = moveSlice(markers, dots, cursor);
  });
}

function moveSlice(markers: PointPrimitiveCollection, dots: DotIndex, cursor: number) {
  const count = markers.length;
  const sliceEnd = Math.min(cursor + Math.ceil(count * SLICE_RATIO), count);
  const nowMs = Date.now();
  for (let index = cursor; index < sliceEnd; index++) {
    const movingDot = dots.get(markers.get(index).id);
    if (movingDot) moveDot(movingDot, nowMs);
  }
  return sliceEnd < count ? sliceEnd : 0;
}

function moveDot(movingDot: MovingDot, nowMs: number) {
  const elapsedSteps = (nowMs - movingDot.startMs) / movingDot.stepMs;
  const index = CesiumMath.clamp(Math.floor(elapsedSteps), 0, movingDot.positions.length - 2);
  const fraction = CesiumMath.clamp(elapsedSteps - index, 0, 1);
  movingDot.point.position = Cartesian3.lerp(
    movingDot.positions[index],
    movingDot.positions[index + 1],
    fraction,
    LERP_SCRATCH,
  );
}

function listenTurns(scene: Scene, orbit: PolylineCollection, focusHolder: FocusHolder) {
  const calculator = new OrbitCalculator();
  const clock = new Date();
  return scene.preUpdate.addEventListener(() => {
    const layer = focusHolder.current.coming ?? focusHolder.current.leaving;
    if (!layer) return;
    clock.setTime(Date.now());
    turnOrbit(orbit, calculator.siderealTime(layer.drawnAt) - calculator.siderealTime(clock));
  });
}

function turnOrbit(orbit: PolylineCollection, angle: number) {
  Matrix4.fromRotation(Matrix3.fromRotationZ(angle, TURN_SCRATCH), orbit.modelMatrix);
}

function playDots(placement: DotsPlacement) {
  placement.markers.removeAll();
  placement.dots.clear();
  placeBatch(placement, Date.now(), 0);
  return () => clearTimeout(placement.timer);
}

function placeBatch(placement: DotsPlacement, startMs: number, offset: number) {
  const batchEnd = offset + BATCH_SIZE;
  placement.objects
    .slice(offset, batchEnd)
    .forEach((tracked) => placeDot(placement, tracked, startMs));
  placement.paint();
  placement.timer =
    batchEnd < placement.objects.length
      ? window.setTimeout(() => placeBatch(placement, startMs, batchEnd), 0)
      : window.setTimeout(
          () => placeBatch(placement, Date.now(), 0),
          startMs + WINDOW_MS - ROLL_LEAD_MS - Date.now(),
        );
}

function placeDot(placement: DotsPlacement, tracked: TrackedObject, startMs: number) {
  const calculator = new OrbitCalculator();
  const converter = new CesiumConverter();
  const noradId = noradIdOf(tracked);
  const samples = calculator.sampleWindow(tracked, new Date(startMs), WINDOW_MS);
  const placedDot = placement.dots.get(noradId);
  if (!samples.length) return dropDot(placement, placedDot);
  const positions = converter.dotPositions(samples);
  const globeDot: GlobeDot = {
    noradId,
    category: tracked.category,
    band: placedDot?.band ?? orbitBand(samples[0].altitude),
    matching: false,
    point:
      placedDot?.point ??
      placement.markers.add({
        id: noradId,
        position: positions[0],
        color: converter.categoryColor(tracked.category),
      }),
    stepMs: calculator.sampleStep(tracked),
    startMs,
    positions,
  };
  globeDot.matching = dotMatches(placement.filter.current, globeDot);
  placement.dots.set(noradId, globeDot);
}

function dropDot(placement: DotsPlacement, globeDot?: GlobeDot) {
  if (!globeDot) return;
  placement.markers.remove(globeDot.point);
  placement.dots.delete(globeDot.noradId);
}

function orbitBand(altitude: number): OrbitBand {
  if (altitude < LOW_ORBIT_CEILING) return 'lowOrbit';
  if (altitude > HIGH_ORBIT_FLOOR) return 'highOrbit';
  return 'mediumOrbit';
}

function dotMatches({ criteria, nearbyIds }: DotFilter, globeDot: GlobeDot) {
  const { categories, scope } = criteria;
  if (!categories[globeDot.category]) return false;
  if (scope === 'everything') return true;
  if (scope === 'nearby') return nearbyIds.has(globeDot.noradId);
  return scope === globeDot.band;
}

function paintMarkers(scene: Scene, dots: DotIndex, focus: FocusState) {
  const ratio = zoomRatio(scene.camera.positionCartographic.height);
  const size = CesiumMath.lerp(MARKER_MIN_SIZE, MARKER_MAX_SIZE, ratio);
  const focusSize = MARKER_MAX_SIZE * FOCUS_SCALE;
  const crowdAlpha = 1 - focusPresence(focus);
  for (const { noradId, point, matching } of dots.values()) {
    const markerAlpha = isFocusMarker(focus, noradId) ? 1 : crowdAlpha;
    point.pixelSize = CesiumMath.lerp(size, focusSize, focusWeight(focus, noradId));
    point.color = point.color.withAlpha(markerAlpha, ALPHA_SCRATCH);
    point.show = matching && markerAlpha > 0;
  }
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

function countDots(dots: DotIndex): CategoryCounts {
  const counts: CategoryCounts = { plane: 0, satellite: 0, debris: 0 };
  for (const { category, matching } of dots.values()) {
    if (matching) counts[category] += 1;
  }
  return counts;
}

function overheadIds({ scope, observer }: FilterCriteria, objects: TrackedObject[]) {
  if (scope !== 'nearby' || !observer) return new Set<number>();
  const overhead = new OrbitCalculator().overheadObjects(objects, observer, new Date());
  return new Set(overhead.map(noradIdOf));
}

function matchDots(dots: DotIndex, filter: DotFilter) {
  for (const globeDot of dots.values()) {
    globeDot.matching = dotMatches(filter, globeDot);
  }
}

function shiftFocus(
  focus: FocusState,
  orbit: PolylineCollection,
  date: Date,
  tracked?: TrackedObject,
) {
  const layer = tracked && focusLayer(orbit, tracked, date);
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

function focusLayer(orbit: PolylineCollection, tracked: TrackedObject, date: Date): FocusLayer {
  const path = new OrbitCalculator().orbitPath(tracked, date);
  const line = new CesiumConverter().orbitLine(tracked.category, path);
  const polyline = orbit.add({
    positions: line.positions,
    width: ORBIT_WIDTH,
    material: Material.fromType('PolylineDash', { color: line.color }),
  });
  return { noradId: noradIdOf(tracked), tone: line.color, polyline, drawnAt: date };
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
  dots: DotIndex,
  orbit: PolylineCollection,
  focus: FocusState,
  progress: number,
) {
  focus.progress = progress;
  paintMarkers(scene, dots, focus);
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

function aimCamera(
  widget: CesiumWidget,
  homeHolder: ViewHolder,
  dots: DotIndex,
  tracked?: TrackedObject,
) {
  widget.trackedEntity = undefined;
  widget.entities.removeById(FOCUS_TARGET);
  if (tracked) {
    homeHolder.current ??= cameraView(widget.camera);
    trackObject(widget, dots, noradIdOf(tracked));
    return;
  }
  if (homeHolder.current) widget.camera.flyTo(homeHolder.current);
  homeHolder.current = null;
}

function trackObject(widget: CesiumWidget, dots: DotIndex, noradId: number) {
  if (!dots.has(noradId)) return;
  const target = widget.entities.add({
    id: FOCUS_TARGET,
    position: new CallbackPositionProperty(() => dots.get(noradId)?.point.position, false),
    viewFrom: FLIGHT_OFFSET,
    point: { pixelSize: 1, color: Color.TRANSPARENT },
  });
  widget.flyTo(target, { offset: FOCUS_VIEW }).then((landed) => {
    if (landed) widget.trackedEntity = target;
  });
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
      onSelect(pickedId(widget.scene.pick(click.position, PICK_SIZE, PICK_SIZE))),
    ScreenSpaceEventType.LEFT_CLICK,
  );
  return () => handler.destroy();
}

function pickedId(picked: { id?: unknown } | undefined) {
  return typeof picked?.id === 'number' ? picked.id : null;
}

function createCamera(
  widgetHolder: WidgetHolder,
  selectObject: GlobeCamera['selectObject'],
  applyFilters: GlobeCamera['applyFilters'],
): GlobeCamera {
  return {
    zoomIn: () => zoomCamera(widgetHolder, ZOOM_RATIO),
    zoomOut: () => zoomCamera(widgetHolder, -ZOOM_RATIO),
    focusOn: (latitude, longitude) => {
      pinUser(widgetHolder, latitude, longitude);
      focusCamera(widgetHolder, latitude, longitude);
    },
    selectObject,
    applyFilters,
  };
}

function zoomCamera(widgetHolder: WidgetHolder, ratio: number) {
  const widget = widgetHolder.current;
  if (!widget) return;
  const distance = targetDistance(widget.camera);
  const nextDistance = CesiumMath.clamp(
    distance * (1 - ratio),
    ZOOM_MIN_DISTANCE,
    ZOOM_MAX_DISTANCE,
  );
  widget.camera.zoomIn(distance - nextDistance);
}

function targetDistance(camera: Camera) {
  if (Matrix4.equals(camera.transform, Matrix4.IDENTITY)) return camera.positionCartographic.height;
  return Cartesian3.magnitude(camera.position);
}

function focusCamera(widgetHolder: WidgetHolder, latitude: number, longitude: number) {
  const widget = widgetHolder.current;
  if (!widget) return;
  widget.trackedEntity = undefined;
  widget.camera.flyTo({ destination: Cartesian3.fromDegrees(longitude, latitude, FOCUS_HEIGHT) });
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
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
  });
}
