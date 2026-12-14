import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crosshair, Minus, Plus, WifiOff } from 'lucide-react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import './MapView.css';

const hyderabadAirport = [17.2376, 78.4294];
const noPoints = [];
const satelliteTiles = {
  url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  attribution: 'Imagery &copy; <a href="https://www.esri.com/en-us/legal/terms/data-attributions">Esri</a>, Maxar, Earthstar Geographics, and the GIS User Community',
};
const osmAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const streetTiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: osmAttribution,
};

const truckGlyph = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 5h13v11h-13zM14.5 9h4l4 4v3h-8z"/><circle cx="5.5" cy="17.5" r="2.25"/><circle cx="18.5" cy="17.5" r="2.25"/></svg>';
const binGlyph = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M7 7l1 12h8l1-12"/></svg>';

function vehicleIcon(online, active, tone) {
  const size = active ? 38 : 32;
  return L.divIcon({
    className: `ops-map-marker${online ? ' is-online' : ''}${active ? ' is-active' : ''}${tone ? ` fleet-tone-${tone}` : ''}`,
    html: `<span class="ops-map-marker-pin">${truckGlyph}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function binIcon(status) {
  return L.divIcon({
    className: `ops-map-marker ops-map-bin is-${status}`,
    html: `<span class="ops-map-marker-pin">${binGlyph}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });
}

const binIcons = {
  Filled: binIcon('filled'),
  Empty: binIcon('empty'),
  Offline: binIcon('offline'),
};

const icons = {
  regular: vehicleIcon(false, false),
  online: vehicleIcon(true, false),
  active: vehicleIcon(false, true),
  activeOnline: vehicleIcon(true, true),
  teal: vehicleIcon(true, false, 'teal'),
  blue: vehicleIcon(true, false, 'blue'),
  violet: vehicleIcon(true, false, 'violet'),
  activeTeal: vehicleIcon(true, true, 'teal'),
  activeBlue: vehicleIcon(true, true, 'blue'),
  activeViolet: vehicleIcon(true, true, 'violet'),
};

function Camera({ markers, activeId, activePosition, trail, roadRoutes, follow, fitTrail, fitRoadRoutes, focusKey, reset, compact }) {
  const map = useMap();
  const lastRequest = useRef(null);
  const previousPosition = useRef(null);
  const [lat, lng] = activePosition ?? noPoints;

  useEffect(() => {
    const showTrail = fitTrail && trail.length > 1;
    const request = JSON.stringify([markers.map((marker) => marker.id), activeId, showTrail, fitRoadRoutes, focusKey, reset, compact]);
    if (lastRequest.current === request) return;
    lastRequest.current = request;

    const position = markers.find((marker) => marker.id === activeId)?.position;
    if (fitRoadRoutes && roadRoutes.length) {
      map.fitBounds(roadRoutes.flatMap((route) => route.positions), {
        padding: [44, 44], maxZoom: 17, animate: false,
      });
    } else if (showTrail) {
      map.fitBounds(trail, { padding: [44, 44], maxZoom: 17, animate: false });
    } else if (position) {
      map.setView(position, 17, { animate: false });
    } else if (roadRoutes.length) {
      map.fitBounds(roadRoutes.flatMap((route) => route.positions), {
        padding: [30, 36], maxZoom: 16, animate: false,
      });
    } else if (markers.length > 1) {
      map.fitBounds(markers.map((marker) => marker.position), { padding: [44, 44], maxZoom: 15, animate: false });
    } else {
      map.setView(markers[0]?.position ?? hyderabadAirport, compact ? 15 : 16, { animate: false });
    }
  }, [map, markers, activeId, trail, roadRoutes, fitTrail, fitRoadRoutes, focusKey, reset, compact]);

  useEffect(() => {
    const previous = previousPosition.current;
    previousPosition.current = lat == null || lng == null ? null : [lat, lng];
    if (follow && previous && previousPosition.current && (lat !== previous[0] || lng !== previous[1])) {
      map.panInside(previousPosition.current, { padding: [48, 48], animate: false });
    }
  }, [map, follow, lat, lng]);

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false, debounceMoveend: true }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function VehicleMarker({ marker, active, focusKey, motionDuration, playing }) {
  const map = useMap();
  const markerRef = useRef(null);
  // Keep React Leaflet's position prop stable while its underlying marker animates.
  const [initialPosition] = useState(marker.position);
  const lastFocusKey = useRef(focusKey);
  const elapsed = useRef(marker.route?.elapsedNow?.() ?? 0);
  const [lat, lng] = marker.position;
  const positionAt = marker.route?.positionAt;
  const online = marker.status === 'online';
  const activeTone = marker.route ? `active${marker.route.tone[0].toUpperCase()}${marker.route.tone.slice(1)}` : '';
  const icon = marker.route
    ? (active ? icons[activeTone] : icons[marker.route.tone])
    : active ? (online ? icons.activeOnline : icons.active) : (online ? icons.online : icons.regular);

  useEffect(() => {
    const instance = markerRef.current;
    if (!instance || !positionAt || !playing) return;
    let previous;
    let frame = window.requestAnimationFrame(moveOnRoad);

    function moveOnRoad(now) {
      // Cap long gaps so a background tab resumes without jumping ahead.
      if (previous !== undefined) elapsed.current += Math.min(now - previous, 100);
      previous = now;
      instance.setLatLng(positionAt(elapsed.current));
      frame = window.requestAnimationFrame(moveOnRoad);
    }

    return () => window.cancelAnimationFrame(frame);
  }, [positionAt, playing]);

  useEffect(() => {
    const instance = markerRef.current;
    const jump = lastFocusKey.current !== focusKey;
    lastFocusKey.current = focusKey;
    if (!instance || positionAt) return;

    const from = instance.getLatLng();
    const to = L.latLng(lat, lng);
    if (from.equals(to)) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const crossesWorldEdge = Math.abs(to.lng - from.lng) > 180;
    if (jump || motionDuration <= 0 || reducedMotion.matches || crossesWorldEdge || map.distance(from, to) > 25_000) {
      instance.setLatLng(to);
      return;
    }

    const startedAt = performance.now();
    let frame = window.requestAnimationFrame(move);

    function move(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / motionDuration));
      if (progress === 1 || reducedMotion.matches) {
        instance.setLatLng(to);
        return;
      }

      instance.setLatLng([
        from.lat + (to.lat - from.lat) * progress,
        from.lng + (to.lng - from.lng) * progress,
      ]);
      frame = window.requestAnimationFrame(move);
    }

    return () => window.cancelAnimationFrame(frame);
  }, [focusKey, lat, lng, map, motionDuration, positionAt]);

  return (
    <Marker
      ref={markerRef}
      position={initialPosition}
      icon={icon}
      alt={marker.title}
      title={marker.title}
      zIndexOffset={active ? 50 : 0}
    >
      <Popup minWidth={152}>
        <div className="ops-map-popup">
          <strong>{marker.title}</strong>
          {marker.subtitle && <span>{marker.subtitle}</span>}
          {marker.href && <Link to={marker.href}>View tracking</Link>}
        </div>
      </Popup>
    </Marker>
  );
}

function Basemap({ layer, showRoadCredit, onUnavailable }) {
  const failed = useRef(false);
  const tiles = layer === 'satellite' ? satelliteTiles : streetTiles;

  return (
    <TileLayer
      attribution={showRoadCredit && layer === 'satellite' ? `${tiles.attribution} | Roads ${osmAttribution}` : tiles.attribution}
      url={tiles.url}
      maxZoom={19}
      maxNativeZoom={18}
      eventHandlers={{
        loading() {
          failed.current = false;
        },
        tileerror() {
          failed.current = true;
        },
        tileload() {
          onUnavailable(false);
        },
        load(event) {
          if (failed.current && !event.target.getContainer()?.querySelector('.leaflet-tile-loaded')) {
            onUnavailable(true);
          }
        },
      }}
    />
  );
}

function BinMarker({ bin }) {
  return (
    <Marker
      position={bin.position}
      icon={binIcons[bin.status] || binIcons.Offline}
      alt={bin.title}
      title={bin.title}
      zIndexOffset={20}
    >
      <Popup minWidth={160}>
        <div className="ops-map-popup">
          <strong>{bin.title}</strong>
          {bin.subtitle && <span>{bin.subtitle}</span>}
          <span>{bin.status} bin</span>
          {bin.href && <Link to={bin.href}>View bin</Link>}
        </div>
      </Popup>
    </Marker>
  );
}

function routeStroke(route, layer) {
  return route.colors?.[layer] || (layer === 'satellite' ? '#86efac' : '#059669');
}

function Navigation({ onReset }) {
  const map = useMap();

  return (
    <div className="ops-map-navigation" role="group" aria-label="Map navigation">
      <div>
        <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => map.zoomIn()}>
          <Plus size={17} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => map.zoomOut()}>
          <Minus size={17} aria-hidden="true" />
        </button>
      </div>
      <button type="button" aria-label="Recenter map" title="Recenter map" onClick={onReset}>
        <Crosshair size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function MapView({
  markers = noPoints,
  activeId,
  trail = noPoints,
  follow = false,
  fitTrail = false,
  fitRoadRoutes = false,
  focusKey,
  motionDuration = 0,
  roadRoutes = noPoints,
  bins = noPoints,
  playing = false,
  streetToggle = false,
  compact = false,
  className = '',
  label = 'Fleet location map',
}) {
  const [unavailable, setUnavailable] = useState(false);
  const [retry, setRetry] = useState(0);
  const [reset, setReset] = useState(0);
  const [layer, setLayer] = useState('satellite');
  const [fellBack, setFellBack] = useState(false);
  const activePosition = markers.find((marker) => marker.id === activeId)?.position;

  function chooseLayer(next) {
    setLayer(next);
    setUnavailable(false);
    setFellBack(false);
    setRetry((count) => count + 1);
  }

  function reportAvailability(failed) {
    if (failed && streetToggle && layer === 'satellite') {
      setLayer('street');
      setFellBack(true);
    } else {
      setUnavailable(failed);
    }
  }

  return (
    <section className={`ops-map ${className}`} aria-label={label}>
      <MapContainer
        center={hyderabadAirport}
        zoom={compact ? 15 : 16}
        minZoom={3}
        maxZoom={19}
        zoomSnap={streetToggle ? 0.25 : 1}
        zoomDelta={1}
        zoomControl={false}
        scrollWheelZoom={false}
        className="ops-map-canvas"
      >
        <Basemap key={`${layer}:${retry}`} layer={layer} showRoadCredit={roadRoutes.length > 0} onUnavailable={reportAvailability} />
        <Camera
          markers={markers}
          activeId={activeId}
          activePosition={activePosition}
          trail={trail}
          roadRoutes={roadRoutes}
          follow={follow}
          fitTrail={fitTrail}
          fitRoadRoutes={fitRoadRoutes}
          focusKey={focusKey}
          reset={reset}
          compact={compact}
        />
        {roadRoutes.map((route) => (
          <Polyline
            key={`${route.id}-halo`}
            positions={route.positions}
            pathOptions={{ color: '#fff', weight: 7, opacity: 0.82, interactive: false }}
          />
        ))}
        {roadRoutes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.positions}
            pathOptions={{
              color: routeStroke(route, layer),
              weight: 4,
              opacity: 1,
              interactive: false,
            }}
          />
        ))}
        {bins.map((bin) => <BinMarker key={`bin-${bin.id}`} bin={bin} />)}
        {trail.length > 1 && (
          <>
            <Polyline positions={trail} pathOptions={{ color: '#fff', weight: 7, opacity: 0.84, interactive: false }} />
            <Polyline positions={trail} pathOptions={{ color: '#059669', weight: 4, opacity: 1, interactive: false }} />
          </>
        )}
        {markers.map((marker) => (
          <VehicleMarker
            key={marker.id}
            marker={marker}
            active={marker.id === activeId}
            focusKey={focusKey}
            motionDuration={motionDuration}
            playing={playing}
          />
        ))}
        <Navigation onReset={() => setReset((count) => count + 1)} />
      </MapContainer>
      {streetToggle ? (
        <div className="ops-map-layers" role="group" aria-label="Map style">
          <button type="button" aria-pressed={layer === 'satellite'} onClick={() => chooseLayer('satellite')}>Satellite</button>
          <button type="button" aria-pressed={layer === 'street'} onClick={() => chooseLayer('street')}>Streets</button>
        </div>
      ) : <span className="ops-map-satellite-label">Satellite</span>}
      {bins.length > 0 && (
        <ul className="ops-map-legend" aria-label="Bin status">
          <li><i className="is-filled" />Filled</li>
          <li><i className="is-empty" />Empty</li>
          <li><i className="is-offline" />Offline</li>
        </ul>
      )}
      {(unavailable || fellBack) && (
        <div className="ops-map-unavailable" role="status">
          <WifiOff size={15} aria-hidden="true" />
          <span>{unavailable ? 'Map tiles are unavailable.' : 'Satellite unavailable. Showing streets.'}</span>
          <button
            type="button"
            onClick={() => chooseLayer(fellBack && !unavailable ? 'satellite' : layer)}
          >
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
