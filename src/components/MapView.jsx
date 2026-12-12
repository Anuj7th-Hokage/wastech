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

const truckGlyph = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 5h13v11h-13zM14.5 9h4l4 4v3h-8z"/><circle cx="5.5" cy="17.5" r="2.25"/><circle cx="18.5" cy="17.5" r="2.25"/></svg>';

function vehicleIcon(online, active) {
  const size = active ? 38 : 32;
  return L.divIcon({
    className: `ops-map-marker${online ? ' is-online' : ''}${active ? ' is-active' : ''}`,
    html: `<span class="ops-map-marker-pin">${truckGlyph}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const icons = {
  regular: vehicleIcon(false, false),
  online: vehicleIcon(true, false),
  active: vehicleIcon(false, true),
  activeOnline: vehicleIcon(true, true),
};

function Camera({ markers, activeId, activePosition, trail, follow, fitTrail, focusKey, reset, compact }) {
  const map = useMap();
  const lastRequest = useRef(null);
  const previousPosition = useRef(null);
  const [lat, lng] = activePosition ?? noPoints;

  useEffect(() => {
    const showTrail = fitTrail && trail.length > 1;
    const request = JSON.stringify([markers.map((marker) => marker.id), activeId, showTrail, focusKey, reset, compact]);
    if (lastRequest.current === request) return;
    lastRequest.current = request;

    const position = markers.find((marker) => marker.id === activeId)?.position;
    if (showTrail) {
      map.fitBounds(trail, { padding: [44, 44], maxZoom: 17, animate: false });
    } else if (position) {
      map.setView(position, 17, { animate: false });
    } else if (markers.length > 1) {
      map.fitBounds(markers.map((marker) => marker.position), { padding: [44, 44], maxZoom: 15, animate: false });
    } else {
      map.setView(markers[0]?.position ?? hyderabadAirport, compact ? 15 : 16, { animate: false });
    }
  }, [map, markers, activeId, trail, fitTrail, focusKey, reset, compact]);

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

function VehicleMarker({ marker, active, focusKey, motionDuration }) {
  const map = useMap();
  const markerRef = useRef(null);
  // Keep React Leaflet's position prop stable while its underlying marker animates.
  const [initialPosition] = useState(marker.position);
  const lastFocusKey = useRef(focusKey);
  const [lat, lng] = marker.position;
  const online = marker.status === 'online';
  const icon = active ? (online ? icons.activeOnline : icons.active) : (online ? icons.online : icons.regular);

  useEffect(() => {
    const instance = markerRef.current;
    const jump = lastFocusKey.current !== focusKey;
    lastFocusKey.current = focusKey;
    if (!instance) return;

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
  }, [focusKey, lat, lng, map, motionDuration]);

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

function SatelliteBasemap({ onUnavailable }) {
  const failed = useRef(false);

  return (
    <TileLayer
      attribution={satelliteTiles.attribution}
      url={satelliteTiles.url}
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
  focusKey,
  motionDuration = 0,
  compact = false,
  className = '',
  label = 'Fleet location map',
}) {
  const [unavailable, setUnavailable] = useState(false);
  const [retry, setRetry] = useState(0);
  const [reset, setReset] = useState(0);
  const activePosition = markers.find((marker) => marker.id === activeId)?.position;

  return (
    <section className={`ops-map ${className}`} aria-label={label}>
      <MapContainer
        center={hyderabadAirport}
        zoom={compact ? 15 : 16}
        minZoom={3}
        maxZoom={19}
        zoomControl={false}
        scrollWheelZoom={false}
        className="ops-map-canvas"
      >
        <SatelliteBasemap key={retry} onUnavailable={setUnavailable} />
        <Camera
          markers={markers}
          activeId={activeId}
          activePosition={activePosition}
          trail={trail}
          follow={follow}
          fitTrail={fitTrail}
          focusKey={focusKey}
          reset={reset}
          compact={compact}
        />
        {trail.length > 1 && (
          <>
            <Polyline positions={trail} pathOptions={{ color: '#fff', weight: 7, opacity: 0.84, interactive: false }} />
            <Polyline positions={trail} pathOptions={{ color: '#1678b9', weight: 4, opacity: 1, interactive: false }} />
          </>
        )}
        {markers.map((marker) => (
          <VehicleMarker
            key={marker.id}
            marker={marker}
            active={marker.id === activeId}
            focusKey={focusKey}
            motionDuration={motionDuration}
          />
        ))}
        <Navigation onReset={() => setReset((count) => count + 1)} />
      </MapContainer>
      <span className="ops-map-satellite-label">Satellite</span>
      {unavailable && (
        <div className="ops-map-unavailable" role="status">
          <WifiOff size={15} aria-hidden="true" />
          <span>Satellite tiles are unavailable.</span>
          <button
            type="button"
            onClick={() => {
              setUnavailable(false);
              setRetry((count) => count + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
