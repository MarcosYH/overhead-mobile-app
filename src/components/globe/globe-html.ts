// React Native → page: `window.overhead.update(payload)` through `injectJavaScript`.
// Page → React Native: `ReactNativeWebView.postMessage(JSON)` with `ready`, `select` or `error`.
// On the web (globe-view.web.tsx), the same page runs in an <iframe> and uses `window.postMessage`.

export const CESIUM_VERSION = '1.120.0';
export const CESIUM_BASE_URL = `https://cdn.jsdelivr.net/npm/cesium@${CESIUM_VERSION}/Build/Cesium/`;

export type MapStyle = 'map' | 'satellite';

export function buildGlobeHtml({
  background,
  colors,
  mapStyle,
}: {
  background: string;
  mapStyle: MapStyle;
  colors: Record<'user' | 'iss' | 'aircraft' | 'satellite' | 'debris', string>;
}): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="${CESIUM_BASE_URL}Widgets/widgets.css" />
<style>
  html, body, #globe { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #000; }
  /* Every touch (pinch, drag, rotate) goes to CesiumJS, never to the WebView page zoom or scroll. */
  html, body, #globe, canvas { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .cesium-viewer-bottom { opacity: 0.55; transform: scale(0.75); transform-origin: left bottom; }
  .cesium-widget-credits { font-size: 9px; }
</style>
<script src="${CESIUM_BASE_URL}Cesium.js"></script>
</head>
<body>
<div id="globe"></div>
<script>
(function () {
  // Native: react-native-webview bridge. Web: the page lives in an <iframe>, talk to the parent window.
  function post(message) {
    var data = JSON.stringify(message);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(data);
    else if (window.parent && window.parent !== window) window.parent.postMessage({ source: 'overhead-globe', data: data }, '*');
  }
  window.addEventListener('message', function (event) {
    var message = event.data;
    if (!message || message.source !== 'overhead-app' || !window.overhead) return;
    if (message.command) window.overhead[message.command].apply(null, message.args || []);
    else window.overhead.update(message.payload);
  });
  window.onerror = function (message) { post({ type: 'error', message: String(message) }); };

  if (!window.Cesium) {
    post({ type: 'error', message: 'CesiumJS could not be loaded' });
    return;
  }

  var viewer = new Cesium.Viewer('globe', {
    baseLayer: false,
    animation: false,
    timeline: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    // Only render when something changes: much lighter on low-end phones.
    requestRenderMode: true,
    maximumRenderTimeChange: Infinity,
  });
  var scene = viewer.scene;
  // No day / night shading: the night side would turn black. The clock still places the Sun and the Moon.
  scene.globe.enableLighting = false;
  scene.globe.depthTestAgainstTerrain = true;
  viewer.clock.shouldAnimate = false;
  viewer.clock.currentTime = Cesium.JulianDate.now();
  scene.fog.enabled = false;
  scene.skyBox.show = true;
  scene.sun.show = true;
  scene.moon.show = true;
  if (scene.skyAtmosphere) scene.skyAtmosphere.show = true;
  scene.globe.showGroundAtmosphere = false;
  scene.backgroundColor = Cesium.Color.BLACK;
  scene.globe.baseColor = Cesium.Color.fromCssColorString('#0B1E3A');
  var controller = scene.screenSpaceCameraController;
  controller.enableInputs = true;
  controller.enableZoom = true;
  controller.enableRotate = true;
  controller.enableTilt = true;
  controller.minimumZoomDistance = 500;

  // Detailed map tiles from Esri (free, no key, CORS enabled), loaded on demand while zooming.
  var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  function esriLayer(service, maximumLevel, credit) {
    return new Cesium.ImageryLayer(new Cesium.UrlTemplateImageryProvider({
      url: ESRI + service + '/MapServer/tile/{z}/{y}/{x}',
      maximumLevel: maximumLevel,
      credit: credit,
    }));
  }
  var CANVAS_CREDIT = 'Esri, HERE, Garmin, © OpenStreetMap contributors';
  var STYLES = {
    map: [
      esriLayer('Canvas/World_Dark_Gray_Base', 16, CANVAS_CREDIT),
      esriLayer('Canvas/World_Dark_Gray_Reference', 16, CANVAS_CREDIT),
    ],
    satellite: [
      esriLayer('World_Imagery', 19, 'Esri, Maxar, Earthstar Geographics'),
      esriLayer('Reference/World_Boundaries_and_Places', 19, 'Esri, HERE, Garmin'),
    ],
  };
  function setStyle(name) {
    var layers = STYLES[name] || STYLES.map;
    viewer.imageryLayers.removeAll(false);
    for (var i = 0; i < layers.length; i++) viewer.imageryLayers.add(layers[i]);
    scene.requestRender();
  }
  setStyle(${JSON.stringify(mapStyle)});
  controller.maximumZoomDistance = 1000000000;

  var CSS_COLORS = ${JSON.stringify(colors)};
  var COLORS = {};
  for (var key in CSS_COLORS) COLORS[key] = Cesium.Color.fromCssColorString(CSS_COLORS[key]);
  var SIZES = { iss: 14, aircraft: 5, satellite: 6, debris: 4 };

  var entities = {};
  var trackEntities = {};
  var userEntity = null;
  var lastFocus = null;
  var hasFlown = false;
  var lastPayload = null;

  function position(p) {
    return Cesium.Cartesian3.fromDegrees(p.longitude, p.latitude, Math.max(0, p.altitudeKm) * 1000);
  }

  // Dead reckoning: planes move smoothly between two OpenSky updates (every 30 s).
  // The position is pushed forward along the heading at the plane speed, for at most 90 s.
  var EARTH_RADIUS_M = 6371000;
  var MAX_EXTRAPOLATION_S = 90;
  var motions = {};
  function motionFor(o) {
    return {
      lat: o.latitude,
      lon: o.longitude,
      alt: Math.max(0, o.altitudeKm) * 1000,
      heading: o.headingDeg || 0,
      speed: o.speedKmh || 0,
      t: o.updatedAt || Date.now(),
    };
  }
  function movedPosition(m) {
    var dt = Math.min(MAX_EXTRAPOLATION_S, Math.max(0, (Date.now() - m.t) / 1000));
    var d = ((m.speed / 3.6) * dt) / EARTH_RADIUS_M;
    var lat1 = Cesium.Math.toRadians(m.lat);
    var lon1 = Cesium.Math.toRadians(m.lon);
    var th = Cesium.Math.toRadians(m.heading);
    var lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(th));
    var lon2 = lon1 + Math.atan2(Math.sin(th) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
    return Cesium.Cartesian3.fromRadians(lon2, lat2, m.alt);
  }
  function movingPosition(id) {
    return new Cesium.CallbackProperty(function () {
      var m = motions[id];
      return m ? movedPosition(m) : undefined;
    }, false);
  }
  // Redraw a few times per second while planes are shown (render-on-demand otherwise).
  setInterval(function () {
    for (var id in motions) {
      scene.requestRender();
      return;
    }
  }, 250);

  function updateUser(user) {
    if (!user) return;
    // Slightly above the ground so the globe does not hide it.
    var pos = Cesium.Cartesian3.fromDegrees(user.longitude, user.latitude, 200);
    if (!userEntity) {
      userEntity = viewer.entities.add({
        id: '__user',
        position: pos,
        point: { pixelSize: 16, color: COLORS.user, outlineColor: Cesium.Color.fromCssColorString('#161412'), outlineWidth: 2 },
        label: {
          text: 'Toi',
          font: '600 13px sans-serif',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 3,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -18),
        },
      });
    } else {
      userEntity.position = pos;
    }
  }

  function svgImage(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  var PLANE_IMAGE = svgImage(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<path d="M32 3c2.4 0 4 2 4 4.5V24l23 13.5V44l-23-7.5V50l7.5 5.5V61L32 58l-11.5 3v-5.5L28 50V36.5L5 44v-6.5L28 24V7.5C28 5 29.6 3 32 3z"' +
      ' fill="' + CSS_COLORS.aircraft + '" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/></svg>'
  );
  var ISS_IMAGE = svgImage(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 60">' +
      '<g stroke="#000" stroke-width="1.5">' +
      '<rect x="4" y="3" width="9" height="22" fill="' + CSS_COLORS.iss + '"/><rect x="4" y="35" width="9" height="22" fill="' + CSS_COLORS.iss + '"/>' +
      '<rect x="16" y="3" width="9" height="22" fill="' + CSS_COLORS.iss + '"/><rect x="16" y="35" width="9" height="22" fill="' + CSS_COLORS.iss + '"/>' +
      '<rect x="71" y="3" width="9" height="22" fill="' + CSS_COLORS.iss + '"/><rect x="71" y="35" width="9" height="22" fill="' + CSS_COLORS.iss + '"/>' +
      '<rect x="83" y="3" width="9" height="22" fill="' + CSS_COLORS.iss + '"/><rect x="83" y="35" width="9" height="22" fill="' + CSS_COLORS.iss + '"/>' +
      '<rect x="2" y="27" width="92" height="6" fill="#E5E5E5"/>' +
      '<rect x="40" y="12" width="16" height="36" rx="4" fill="#FAFAFA"/>' +
      '<rect x="32" y="22" width="32" height="16" rx="4" fill="#D4D4D4"/>' +
      '<rect x="30" y="44" width="6" height="12" fill="#A3A3A3"/><rect x="60" y="4" width="6" height="12" fill="#A3A3A3"/>' +
      '</g></svg>'
  );

  // Icons shrink when the camera is far away, so they never hide the Earth in the "Tout" view.
  var FAR_SCALE = new Cesium.NearFarScalar(2.0e7, 1.0, 1.2e8, 0.35);

  function createGraphics(o, color, size, focused) {
    if (o.kind === 'aircraft') {
      var planeSize = focused ? 34 : 18;
      return {
        billboard: {
          image: PLANE_IMAGE,
          width: planeSize,
          height: planeSize,
          rotation: -Cesium.Math.toRadians(o.headingDeg || 0),
          alignedAxis: Cesium.Cartesian3.UNIT_Z,
          scaleByDistance: FAR_SCALE,
        },
      };
    }
    if (o.kind === 'iss') {
      return {
        billboard: { image: ISS_IMAGE, width: focused ? 72 : 48, height: focused ? 45 : 30, scaleByDistance: FAR_SCALE },
      };
    }
    return { point: { pixelSize: size, color: color, outlineColor: Cesium.Color.BLACK.withAlpha(0.6), outlineWidth: 1 } };
  }

  function updateObjects(objects, focusId) {
    var seen = {};
    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      seen[o.id] = true;
      var color = COLORS[o.kind] || COLORS.satellite;
      var focused = o.id === focusId;
      var size = (SIZES[o.kind] || 6) + (focused ? 6 : 0);
      var showLabel = o.kind === 'iss' || focused;
      if (o.kind === 'aircraft') motions[o.id] = motionFor(o);
      var entity = entities[o.id];
      if (!entity) {
        var graphics = createGraphics(o, color, size, focused);
        entity = viewer.entities.add({
          id: o.id,
          position: o.kind === 'aircraft' ? movingPosition(o.id) : position(o),
          point: graphics.point,
          billboard: graphics.billboard,
          label: {
            text: o.name,
            show: showLabel,
            font: '600 12px sans-serif',
            fillColor: color,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, o.kind === 'iss' ? -26 : -18),
          },
        });
        entities[o.id] = entity;
      } else {
        if (o.kind !== 'aircraft') entity.position = position(o);
        if (entity.point) entity.point.pixelSize = size;
        if (entity.billboard && o.kind === 'aircraft') {
          entity.billboard.rotation = -Cesium.Math.toRadians(o.headingDeg || 0);
        }
        entity.label.show = showLabel;
      }
    }
    for (var id in entities) {
      if (!seen[id]) {
        viewer.entities.remove(entities[id]);
        delete entities[id];
        delete motions[id];
      }
    }
    updateRoutes(objects, focusId);
  }

  // Dashed line to the arrival airport, solid line from the departure one (focused plane only).
  var routeEntities = {};
  var airportEntities = {};

  function airportMarker(airport, showLabel) {
    if (airportEntities[airport.code]) return;
    airportEntities[airport.code] = viewer.entities.add({
      id: 'airport:' + airport.code,
      position: Cesium.Cartesian3.fromDegrees(airport.longitude, airport.latitude, 200),
      point: { pixelSize: 6, color: Cesium.Color.WHITE, outlineColor: Cesium.Color.BLACK, outlineWidth: 2 },
      label: {
        text: airport.code,
        show: !!showLabel,
        font: '600 11px sans-serif',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -12),
      },
    });
  }

  function routeLine(key, fromPlaneId, airport, toAirport, color, width, dashed) {
    var airportPosition = Cesium.Cartesian3.fromDegrees(airport.longitude, airport.latitude, 0);
    routeEntities[key] = viewer.entities.add({
      id: 'route:' + key,
      polyline: {
        positions: new Cesium.CallbackProperty(function () {
          var m = motions[fromPlaneId];
          if (!m) return [];
          var plane = movedPosition(m);
          return toAirport ? [plane, airportPosition] : [airportPosition, plane];
        }, false),
        arcType: Cesium.ArcType.GEODESIC,
        width: width,
        material: dashed ? new Cesium.PolylineDashMaterialProperty({ color: color, dashLength: 12 }) : color,
      },
    });
  }

  function updateRoutes(objects, focusId) {
    var wanted = {};
    var airports = {};
    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      if (o.kind !== 'aircraft' || !o.route) continue;
      var focused = o.id === focusId;
      var toKey = o.id + '>' + o.route.destination.code + (focused ? '*' : '');
      wanted[toKey] = true;
      airports[o.route.destination.code] = airports[o.route.destination.code] || focused;
      if (!routeEntities[toKey]) {
        routeLine(toKey, o.id, o.route.destination, true, COLORS.aircraft.withAlpha(focused ? 0.95 : 0.6), focused ? 3 : 1.5, true);
      }
      airportMarker(o.route.destination, focused);
      if (focused) {
        var fromKey = o.route.origin.code + '>' + o.id;
        wanted[fromKey] = true;
        airports[o.route.origin.code] = true;
        if (!routeEntities[fromKey]) {
          routeLine(fromKey, o.id, o.route.origin, false, COLORS.aircraft.withAlpha(0.35), 2, false);
        }
        airportMarker(o.route.origin, true);
      }
    }
    for (var key in routeEntities) {
      if (!wanted[key]) {
        viewer.entities.remove(routeEntities[key]);
        delete routeEntities[key];
      }
    }
    for (var code in airportEntities) {
      if (!(code in airports)) {
        viewer.entities.remove(airportEntities[code]);
        delete airportEntities[code];
      } else {
        // Airport codes only for the selected plane: around a hub, all the codes would overlap.
        airportEntities[code].label.show = airports[code];
      }
    }
  }

  function updateTracks(tracks) {
    var seen = {};
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      seen[t.id] = true;
      var positions = t.points.map(position);
      if (trackEntities[t.id]) viewer.entities.remove(trackEntities[t.id]);
      trackEntities[t.id] = viewer.entities.add({
        polyline: {
          positions: positions,
          width: 2,
          arcType: Cesium.ArcType.NONE,
          material: new Cesium.PolylineDashMaterialProperty({
            color: Cesium.Color.fromCssColorString(t.color),
            dashLength: 14,
          }),
        },
      });
    }
    for (var id in trackEntities) {
      if (!seen[id]) {
        viewer.entities.remove(trackEntities[id]);
        delete trackEntities[id];
      }
    }
  }

  function flyTo(payload) {
    var target = null;
    var height = payload.cameraHeightKm || 14000;
    if (payload.focusId) {
      for (var i = 0; i < payload.objects.length; i++) {
        if (payload.objects[i].id === payload.focusId) target = payload.objects[i];
      }
    }
    var center = target || payload.user;
    if (!center) return;
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(center.longitude, center.latitude, height * 1000),
      orientation: { heading: 0, pitch: -Cesium.Math.PI_OVER_TWO, roll: 0 },
      duration: hasFlown ? 1.2 : 0,
    });
    hasFlown = true;
  }

  window.overhead = {
    style: setStyle,
    /** factor > 1 zooms in, < 1 zooms out */
    zoom: function (factor) {
      var height = viewer.camera.positionCartographic.height;
      if (factor > 1) viewer.camera.zoomIn(height * (1 - 1 / factor));
      else viewer.camera.zoomOut(height * (1 / factor - 1));
      scene.requestRender();
    },
    view: function (heightKm) {
      if (!lastPayload) return;
      flyTo({ user: lastPayload.user, objects: lastPayload.objects, cameraHeightKm: heightKm });
      scene.requestRender();
    },
    update: function (payload) {
      lastPayload = payload;
      viewer.clock.currentTime = Cesium.JulianDate.now();
      try {
        updateUser(payload.user);
        updateObjects(payload.objects || [], payload.focusId);
        updateTracks(payload.tracks || []);
        // The camera only moves on the first update (or an explicit recenter): selecting an object
        // must never zoom out or move the view the user chose.
        if (!hasFlown || payload.recenter) flyTo(payload);
        lastFocus = payload.focusId;
        viewer.scene.requestRender();
      } catch (e) {
        post({ type: 'error', message: String(e && e.message ? e.message : e) });
      }
    },
  };

  var handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  handler.setInputAction(function (click) {
    var picked = viewer.scene.pick(click.position);
    if (Cesium.defined(picked) && picked.id && picked.id.id && picked.id.id !== '__user' && entities[picked.id.id]) {
      post({ type: 'select', id: picked.id.id });
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  post({ type: 'ready' });
})();
</script>
</body>
</html>`;
}
