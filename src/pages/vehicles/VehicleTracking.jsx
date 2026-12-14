import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity, ArrowLeft, BatteryCharging, Clock3, Download,
  Gauge, LocateFixed, MapPin, Maximize, Minimize, Pause, Play, Power, Radio, Route,
  SkipBack, SkipForward, Truck,
} from 'lucide-react';
import MapView from '../../components/MapView';
import { getBins, getRouteStops, getVehicles, todayStr } from '../../data/api';
import { binsOnDemoRoute, getDemoFleetRoute } from '../../data/demoFleet';
import {
  getGpsCoordinates, getGpsStatus, resolveTrackedVehicle, useFleetTelemetry, useVehicleGpsHistory,
  vehicleTrackingUrl,
} from '../../data/fleet';
import { calendarDateFromTs, extractTimePart } from '../../utils/dates';
import { downloadXlsx } from '../../utils/download';
import './VehicleTracking.css';

const REPLAY_INTERVAL = 1350;
const MARKER_TRANSITION_MS = 950;
const EMPTY_ROWS = [];
const REPLAY_SPEEDS = [0.5, 1, 2];
const dateLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function formatTimestamp(value) {
  if (!value) return '—';
  const date = new Date(`${calendarDateFromTs(value)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? extractTimePart(value) : `${dateLabel.format(date)}, ${extractTimePart(value)}`;
}

function ignitionLabel(value) {
  if (value == null) return '—';
  return ['true', 'on', '1'].includes(String(value).toLowerCase()) ? 'On' : 'Off';
}

function speedLabel(point) {
  return point?.Speed == null ? '—' : `${point.Speed} km/h`;
}

function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  return `${seconds}s`;
}

function pointGapMs(current, previous) {
  if (!current || !previous) return null;
  const gap = Date.parse(current.LocationTime) - Date.parse(previous.LocationTime);
  return Number.isFinite(gap) ? gap : null;
}

export default function VehicleTracking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const vehicle = resolveTrackedVehicle(params);
  const vehicles = getVehicles();

  return (
    <div className="tracking-page">
      <header className="tracking-heading">
        <div>
          <Link className="tracking-back" to="/vehicles"><ArrowLeft size={15} aria-hidden="true" /> Vehicle reports</Link>
          <h1>Vehicle tracking</h1>
          {vehicle && <p>{vehicle.vehicle_name} <span aria-hidden="true">·</span> {vehicle.vehicle_no}</p>}
        </div>
        {vehicles.length > 0 && (
          <div className="form-group tracking-vehicle-picker">
            <label htmlFor="tracking-vehicle">Vehicle</label>
            <span className="tracking-vehicle-field">
              <Truck size={16} aria-hidden="true" />
              <select id="tracking-vehicle" className="form-control" value={vehicle?.id ?? ''} onChange={(event) => {
                const nextVehicle = vehicles.find((item) => String(item.id) === event.target.value);
                if (nextVehicle) navigate(vehicleTrackingUrl(nextVehicle));
              }}>
                {!vehicle && <option value="" disabled>Select a vehicle</option>}
                {vehicles.map((item) => (
                  <option key={item.id} value={item.id}>{item.vehicle_no} · {item.vehicle_name}</option>
                ))}
              </select>
            </span>
          </div>
        )}
      </header>

      {vehicle ? (
        <TrackingWorkspace key={vehicle.id} vehicle={vehicle} />
      ) : (
        <div className="ops-panel tracking-not-found">
          <MapPin size={28} aria-hidden="true" />
          <h2>Vehicle not found</h2>
          <p>Choose a vehicle to see its location and GPS history.</p>
          <Link className="ops-button" to="/vehicles">View fleet</Link>
        </div>
      )}
    </div>
  );
}

function TrackingWorkspace({ vehicle }) {
  const today = todayStr();
  const [date, setDate] = useState(today);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [playback, setPlayback] = useState(null);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [showTrail, setShowTrail] = useState(true);
  const [fitTrail, setFitTrail] = useState(false);
  const [focusKey, setFocusKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [demoLivePlaying, setDemoLivePlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const mapPanel = useRef(null);
  const expandButton = useRef(null);
  const trackedVehicles = useMemo(() => [vehicle], [vehicle]);
  const telemetry = useFleetTelemetry(trackedVehicles);
  const history = useVehicleGpsHistory(vehicle, date);
  const latestPoint = telemetry.latestByVehicleId[vehicle.id] ?? null;
  const isDemo = telemetry.source === 'demo';
  const demoRoute = isDemo ? getDemoFleetRoute(vehicle.id) : undefined;

  const rows = useMemo(() => [...(history.rows ?? EMPTY_ROWS)].sort((first, second) => (
    Date.parse(first.LocationTime) - Date.parse(second.LocationTime)
  )), [history.rows]);
  const routePoints = useMemo(() => rows.filter(getGpsCoordinates), [rows]);
  const canReplay = isDemo && routePoints.length > 1;
  const playbackPoint = canReplay && playback ? routePoints[playback.index] : null;
  const currentPoint = playbackPoint ?? selectedPoint ?? latestPoint;
  const isPlaying = Boolean(playbackPoint && playback.playing);
  const mode = playbackPoint ? 'replay' : selectedPoint ? 'history' : 'latest';
  const demoLive = Boolean(demoRoute && mode === 'latest');
  const status = demoLive ? 'online' : getGpsStatus(currentPoint, mode === 'latest' ? telemetry : undefined);
  const liveOnline = !isDemo && mode === 'latest' && status === 'online';
  const moving = (demoLive && demoLivePlaying) || (liveOnline && Number(currentPoint?.Speed) > 0);
  const replayStepDuration = REPLAY_INTERVAL / replaySpeed;
  const motionDuration = mode === 'replay'
    ? Math.min(MARKER_TRANSITION_MS, replayStepDuration * 0.72)
    : liveOnline ? MARKER_TRANSITION_MS : 0;
  const coordinates = demoLive ? demoRoute.positionNow() : getGpsCoordinates(currentPoint);
  const telemetryPoint = demoLive ? {
    ...(currentPoint || {}),
    DeviceStatus: 'online',
    IsIgnitionOn: 'True',
    Speed: demoRoute.reportedSpeed,
  } : currentPoint;
  const hasLatestPosition = Boolean(demoRoute || getGpsCoordinates(latestPoint));
  const hasTrail = Boolean(coordinates && routePoints.length > 1 && (mode !== 'latest' || calendarDateFromTs(latestPoint?.LocationTime) === date));
  const trail = useMemo(() => {
    if (!showTrail || !hasTrail) return [];
    if (mode === 'replay' || mode === 'history') {
      const activeId = (playbackPoint ?? selectedPoint)?.id;
      const activeIndex = routePoints.findIndex((point) => point.id === activeId);
      const visible = activeIndex >= 0 ? routePoints.slice(0, activeIndex + 1) : routePoints;
      return visible.map(getGpsCoordinates).filter(Boolean);
    }
    return routePoints.map(getGpsCoordinates).filter(Boolean);
  }, [hasTrail, mode, playbackPoint, routePoints, selectedPoint, showTrail]);
  const roadRoutes = demoRoute ? [{ id: vehicle.id, positions: demoRoute.positions, colors: demoRoute.colors }] : EMPTY_ROWS;
  const routeBins = demoRoute
    ? binsOnDemoRoute(demoRoute, getRouteStops(demoRoute.collectionRoute), getBins())
    : EMPTY_ROWS;
  const markers = (() => {
    const position = demoLive ? demoRoute.positionNow() : getGpsCoordinates(currentPoint);
    if (!position) return [];
    return [{
      id: vehicle.id,
      position,
      route: demoLive ? demoRoute : undefined,
      title: vehicle.vehicle_no,
      subtitle: demoLive
        ? `${demoRoute.name} · ${demoRoute.roadType}`
        : (currentPoint?.address || vehicle.vehicle_name),
      status,
    }];
  })();
  const focusPoint = playbackPoint ?? selectedPoint;
  const focusIndex = focusPoint
    ? routePoints.findIndex((point) => point.id === focusPoint.id)
    : -1;
  const previousFocusPoint = focusIndex > 0 ? routePoints[focusIndex - 1] : null;
  const nextFocusPoint = focusIndex >= 0 && focusIndex < routePoints.length - 1
    ? routePoints[focusIndex + 1]
    : null;
  const tripStartMs = routePoints[0] ? Date.parse(routePoints[0].LocationTime) : null;
  const tripEndMs = routePoints.at(-1) ? Date.parse(routePoints.at(-1).LocationTime) : null;
  const tripDurationMs = tripStartMs != null && tripEndMs != null ? tripEndMs - tripStartMs : null;
  const elapsedTripMs = focusPoint && tripStartMs != null
    ? Date.parse(focusPoint.LocationTime) - tripStartMs
    : null;
  const gapFromPreviousMs = pointGapMs(focusPoint, previousFocusPoint);
  const gapToNextMs = pointGapMs(nextFocusPoint, focusPoint);
  const remainingReplayMs = playbackPoint && focusIndex >= 0
    ? ((routePoints.length - 1 - focusIndex) * REPLAY_INTERVAL) / replaySpeed
    : null;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setTimeout(() => {
      setPlayback((current) => {
        if (!current?.playing) return current;
        const index = Math.min(current.index + 1, routePoints.length - 1);
        return { index, playing: index < routePoints.length - 1 };
      });
    }, replayStepDuration);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playback?.index, replayStepDuration, routePoints.length]);

  useEffect(() => {
    const panel = mapPanel.current;
    let wasFullscreen = false;

    function syncFullscreen() {
      const isFullscreen = document.fullscreenElement === panel;
      if (wasFullscreen && !isFullscreen) {
        setExpanded(false);
        expandButton.current?.focus({ preventScroll: true });
      }
      wasFullscreen = isFullscreen;
    }

    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [expanded]);

  function showLatest() {
    setSelectedPoint(null);
    setPlayback(null);
    setFitTrail(false);
    setFocusKey((key) => key + 1);
  }

  function viewPoint(point) {
    setDemoLivePlaying(false);
    setSelectedPoint(point);
    setPlayback(null);
    setShowTrail(true);
    setFitTrail(true);
    setFocusKey((key) => key + 1);
    window.requestAnimationFrame(() => {
      const panel = mapPanel.current;
      if (!panel) return;
      panel.focus({ preventScroll: true });
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
    });
  }

  function toggleReplay() {
    if (playbackPoint && playback.index < routePoints.length - 1) {
      setPlayback((current) => ({ ...current, playing: !current.playing }));
      return;
    }
    setDemoLivePlaying(false);
    setSelectedPoint(null);
    setShowTrail(true);
    setFitTrail(true);
    setFocusKey((key) => key + 1);
    setPlayback({ index: 0, playing: true });
  }

  function scrubReplay(event) {
    seekReplay(event.currentTarget.valueAsNumber);
  }

  function seekReplay(index) {
    const nextIndex = Math.max(0, Math.min(index, routePoints.length - 1));
    setSelectedPoint(null);
    setPlayback({ index: nextIndex, playing: false });
    setFitTrail(false);
    setFocusKey((key) => key + 1);
  }

  function stepReplay(direction) {
    seekReplay((playback?.index ?? 0) + direction);
  }

  function toggleTrail() {
    setShowTrail(!showTrail);
    setFitTrail(!showTrail && mode !== 'history');
  }

  function toggleMapSize() {
    const panel = mapPanel.current;
    if (!panel) return;
    setExpanded(!expanded);
    expandButton.current?.focus({ preventScroll: true });
    if (!expanded && panel.requestFullscreen) void panel.requestFullscreen().catch(() => {});
    if (expanded && document.fullscreenElement === panel) void document.exitFullscreen().catch(() => {});
  }

  function handleMapKeys(event) {
    if (!expanded) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      toggleMapSize();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]')]
      .filter((element) => element.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function changeDate(event) {
    setDate(event.target.value);
    if (mode !== 'latest') showLatest();
  }

  function exportReport() {
    const data = rows.map((point) => ({
      ID: point.id,
      Latitude: point.Latitude,
      Longitude: point.longitude,
      Address: point.address || '-',
      'Location Time': point.LocationTime,
      Ignition: ignitionLabel(point.IsIgnitionOn).toUpperCase(),
      Speed: point.Speed == null ? '-' : `${point.Speed} Km/H`,
      Status: point.DeviceStatus,
      Battery: point.BatteryPercent == null ? '-' : `${point.BatteryPercent}%`,
      'Ignition Change Time': point.IgnitionChangeTime,
    }));
    downloadXlsx(`Trip_${vehicle.vehicle_no}_${date}.xlsx`, data, 'Trips');
  }

  const mapContext = {
    history: 'Recorded location',
    replay: 'Replay location',
    latest: demoLive ? 'Live simulated route' : coordinates && status === 'online' ? 'Latest location' : 'Last known location',
  }[mode];
  const replayLabel = isPlaying ? 'Pause replay' : playbackPoint && playback.index < routePoints.length - 1 ? 'Resume replay' : 'Replay history';
  const sourceLabel = mode === 'history' ? 'Recorded GPS' : 'Live GPS';
  const replayFirstPoint = routePoints[0];
  const replayLastPoint = routePoints.at(-1);

  return (
    <>
      <section
        className={`ops-panel tracking-map-panel${expanded ? ' is-expanded' : ''}`}
        ref={mapPanel}
        tabIndex={-1}
        role={expanded ? 'dialog' : undefined}
        aria-modal={expanded || undefined}
        aria-labelledby="tracking-map-heading"
        onKeyDown={handleMapKeys}
      >
        <header className="tracking-map-header">
          <div className="tracking-map-title">
            <h2 id="tracking-map-heading">Vehicle map</h2>
            <span className="tracking-map-plate">{vehicle.vehicle_no}</span>
          </div>
          <div className="tracking-map-status" role="status">
            {demoLive ? (
              <span className="tracking-source tracking-source-demo">
                <Radio size={13} aria-hidden="true" />Live simulation
              </span>
            ) : !isDemo && (
              <span className="tracking-source">
                <Radio size={13} aria-hidden="true" />{sourceLabel}
              </span>
            )}
            <StatusBadge status={status} />
            {moving && <span className="tracking-status tracking-status-moving"><Activity size={13} aria-hidden="true" />Moving</span>}
          </div>
          <div className="tracking-map-actions">
            {demoLive && (
              <button
                className="ops-button tracking-action tracking-live-button"
                type="button"
                aria-label={demoLivePlaying ? `Pause ${vehicle.vehicle_no} movement` : `Play ${vehicle.vehicle_no} movement`}
                onClick={() => setDemoLivePlaying((playing) => !playing)}
              >
                {demoLivePlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {demoLivePlaying ? 'Pause movement' : 'Play movement'}
              </button>
            )}
            {canReplay && (
              <button className="ops-button tracking-action tracking-replay-button" type="button" onClick={toggleReplay}>
                {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{replayLabel}
              </button>
            )}
            <button className="ops-button tracking-action tracking-trail-button" type="button" aria-pressed={showTrail && hasTrail} onClick={toggleTrail} disabled={!hasTrail}>
              <Route size={16} aria-hidden="true" /> Point trail
            </button>
            <button className="ops-button tracking-action" type="button" onClick={showLatest} disabled={!hasLatestPosition}>
              <LocateFixed size={16} aria-hidden="true" /> {demoRoute ? 'Live route' : 'Latest position'}
            </button>
            <button
              className="ops-button tracking-action tracking-expand-button"
              type="button"
              ref={expandButton}
              onClick={toggleMapSize}
            >
              {expanded ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
              {expanded ? 'Exit full screen' : 'Expand map'}
            </button>
          </div>
        </header>

        {telemetry.error && (
          <div className="tracking-notice" role="status">
            <span>{telemetry.error}</span>
            <button className="ops-button tracking-action" type="button" onClick={telemetry.refresh}>Refresh GPS</button>
          </div>
        )}

        {!coordinates && (
          <div className="tracking-map-fallback" role="status">
            <MapPin size={16} aria-hidden="true" />
            <p>
              <strong>{telemetry.loading ? 'Connecting to GPS' : 'No GPS position available'}.</strong>
              {' '}Showing Hyderabad, India.
            </p>
          </div>
        )}

        <div className="tracking-map-body">
          <MapView
            markers={markers}
            activeId={vehicle.id}
            trail={trail}
            roadRoutes={roadRoutes}
            bins={routeBins}
            playing={demoLive && demoLivePlaying}
            streetToggle
            follow={mode === 'latest' ? demoLivePlaying || liveOnline : mode === 'replay'}
            fitTrail={fitTrail && trail.length > 1}
            fitRoadRoutes={demoLive && mode === 'latest'}
            focusKey={focusKey}
            motionDuration={motionDuration}
            className="tracking-map"
            label={demoRoute ? `${demoRoute.roadType} for ${vehicle.vehicle_no}` : coordinates ? `Location map for ${vehicle.vehicle_no}` : 'Satellite map of Hyderabad, India'}
          />
        </div>

        {demoRoute && (
          <div className="tracking-route-chip" role="status">
            <Route size={14} aria-hidden="true" />
            <span><strong>{demoRoute.collectionRoute}</strong> · {demoRoute.name}</span>
          </div>
        )}

        {(playbackPoint || selectedPoint) && (
          <section className="tracking-replay-panel" aria-label="Point-wise route view">
            <header className="tracking-replay-heading">
              <div>
                <span>{playbackPoint ? 'Point-wise replay' : 'Point view on route'}</span>
                <strong>{formatTimestamp((playbackPoint ?? selectedPoint).LocationTime)}</strong>
              </div>
              <span className="tracking-replay-position">
                {playbackPoint
                  ? `Point ${playback.index + 1} of ${routePoints.length}`
                  : `Viewing ${selectedPoint.address || 'GPS point'}`}
              </span>
            </header>

            {playbackPoint && (
              <>
                <div className="tracking-replay-controls">
                  <button
                    type="button"
                    className="ops-button tracking-action"
                    aria-label="Previous GPS point"
                    disabled={playback.index === 0}
                    onClick={() => stepReplay(-1)}
                  >
                    <SkipBack size={15} aria-hidden="true" /> Previous
                  </button>
                  <button
                    type="button"
                    className="ops-button tracking-action tracking-replay-button"
                    aria-label={isPlaying ? 'Pause point replay' : 'Play point replay'}
                    onClick={toggleReplay}
                  >
                    {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                    {isPlaying ? 'Pause' : playback.index === routePoints.length - 1 ? 'Replay again' : 'Play'}
                  </button>
                  <button
                    type="button"
                    className="ops-button tracking-action"
                    aria-label="Next GPS point"
                    disabled={playback.index === routePoints.length - 1}
                    onClick={() => stepReplay(1)}
                  >
                    Next <SkipForward size={15} aria-hidden="true" />
                  </button>
                  <label className="tracking-replay-speed">
                    <span>Replay speed</span>
                    <select
                      className="form-control"
                      value={replaySpeed}
                      onChange={(event) => setReplaySpeed(Number(event.target.value))}
                    >
                      {REPLAY_SPEEDS.map((speed) => (
                        <option key={speed} value={speed}>{speed}×</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="tracking-replay-slider">
                  <span>Replay timeline</span>
                  <input
                    type="range"
                    min={0}
                    max={routePoints.length - 1}
                    step={1}
                    value={playback.index}
                    aria-valuetext={`Point ${playback.index + 1} of ${routePoints.length} at ${extractTimePart(playbackPoint.LocationTime)}`}
                    onChange={scrubReplay}
                  />
                </label>
                <div className="tracking-replay-times" aria-hidden="true">
                  <time>{extractTimePart(replayFirstPoint.LocationTime)}</time>
                  <strong>{extractTimePart(playbackPoint.LocationTime)}</strong>
                  <time>{extractTimePart(replayLastPoint.LocationTime)}</time>
                </div>
              </>
            )}

            <dl className="tracking-replay-breakdown">
              <div>
                <dt>Point</dt>
                <dd>{focusIndex >= 0 ? `${focusIndex + 1} / ${routePoints.length}` : 'Selected'}</dd>
              </div>
              <div><dt>Location</dt><dd>{focusPoint.address || 'GPS position'}</dd></div>
              <div><dt>Recorded time</dt><dd>{formatTimestamp(focusPoint.LocationTime)}</dd></div>
              <div><dt>Elapsed on trip</dt><dd>{formatDuration(elapsedTripMs)}</dd></div>
              <div><dt>Gap from previous</dt><dd>{formatDuration(gapFromPreviousMs)}</dd></div>
              <div><dt>Gap to next</dt><dd>{formatDuration(gapToNextMs)}</dd></div>
              <div><dt>Trip duration</dt><dd>{formatDuration(tripDurationMs)}</dd></div>
              <div><dt>Replay remaining</dt><dd>{playbackPoint ? formatDuration(remainingReplayMs) : '—'}</dd></div>
              <div><dt>Speed</dt><dd>{speedLabel(focusPoint)}</dd></div>
              <div><dt>Ignition</dt><dd>{ignitionLabel(focusPoint.IsIgnitionOn)}</dd></div>
              <div><dt>GPS status</dt><dd>{focusPoint.DeviceStatus || 'Unknown'}</dd></div>
              <div><dt>Road type</dt><dd>{demoRoute?.roadType || 'Mapped route'}</dd></div>
            </dl>
          </section>
        )}

        <dl className="tracking-location-summary">
          <div className="tracking-location">
            <MapPin size={18} aria-hidden="true" />
            <dt>{mapContext}</dt>
            <dd>
              {demoLive
                ? `${demoRoute.name} · ${demoRoute.roadType}`
                : currentPoint?.address || (coordinates ? 'GPS coordinates' : 'Unavailable')}
            </dd>
            {coordinates && (
              <dd className="tracking-coordinates">
                {coordinates[0].toFixed(5)}, {coordinates[1].toFixed(5)}
              </dd>
            )}
          </div>
          <Metric
            Icon={Clock3}
            label={demoLive ? 'Simulation' : mode === 'latest' ? 'Last reported' : 'Recorded at'}
            value={demoLive ? (demoLivePlaying ? 'Moving now' : 'Paused') : formatTimestamp(currentPoint?.LocationTime)}
          />
          <Metric Icon={Gauge} label="Speed" value={speedLabel(telemetryPoint)} />
        </dl>
      </section>

      <TelemetryPanel point={telemetryPoint} />

      <section className="ops-panel tracking-history" aria-labelledby="tracking-history-heading">
        <header className="tracking-history-header">
          <div className="tracking-panel-heading">
            <span className="tracking-heading-icon"><Clock3 size={19} aria-hidden="true" /></span>
            <div>
              <h2 id="tracking-history-heading">GPS history</h2>
              {!history.loading && <p>{rows.length} recorded {rows.length === 1 ? 'position' : 'positions'}</p>}
            </div>
          </div>
          <div className="tracking-report-actions">
            <div className="form-group tracking-date-field">
              <label htmlFor="tracking-history-date">History date</label>
              <input id="tracking-history-date" type="date" className="form-control" max={today} value={date} onChange={changeDate} />
            </div>
            <button className="ops-button tracking-action" type="button" onClick={exportReport} disabled={history.loading || !rows.length}>
              <Download size={16} aria-hidden="true" /> Export Excel
            </button>
          </div>
        </header>

        {history.error && (
          <div className="tracking-notice" role="status">
            <span>{history.error}</span>
            <button className="ops-button tracking-action" type="button" onClick={history.refresh}>Try again</button>
          </div>
        )}
        {rows.length ? (
          <HistoryTable rows={rows} selectedId={playbackPoint?.id ?? selectedPoint?.id} onView={viewPoint} />
        ) : (
          <div className="tracking-history-empty" role="status">
            {history.loading ? 'Loading GPS history…' : date ? 'No recorded GPS positions for this date.' : 'Choose a date to see GPS history.'}
          </div>
        )}
      </section>
    </>
  );
}

function TelemetryPanel({ point }) {
  return (
    <section className="ops-panel tracking-telemetry" aria-labelledby="tracking-telemetry-heading">
      <header className="tracking-details-header">
        <div className="tracking-panel-heading">
          <span className="tracking-heading-icon"><Activity size={19} aria-hidden="true" /></span>
          <h2 id="tracking-telemetry-heading">Vehicle telemetry</h2>
        </div>
      </header>
      <dl className="tracking-metrics">
        <Metric Icon={BatteryCharging} label="Battery" value={point?.BatteryPercent == null ? '—' : `${point.BatteryPercent}%`} />
        <Metric Icon={Power} label="Ignition" value={ignitionLabel(point?.IsIgnitionOn)} />
        <Metric Icon={Clock3} label="Ignition changed" value={point?.IgnitionChangeTime ? extractTimePart(point.IgnitionChangeTime) : '—'} />
      </dl>
    </section>
  );
}

function Metric({ Icon, label, value }) {
  return (
    <div className="tracking-metric">
      <Icon size={17} aria-hidden="true" />
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function StatusBadge({ status }) {
  const labels = {
    online: 'Online',
    offline: 'Offline',
    stale: 'Stale position',
    connecting: 'Connecting GPS',
    unavailable: 'GPS unavailable',
    unknown: 'No signal',
  };
  return <span className={`tracking-status tracking-status-${status}`}><i aria-hidden="true" />{labels[status]}</span>;
}

function HistoryTable({ rows, selectedId, onView }) {
  return (
    <div className="tracking-table-scroll" role="region" aria-label="GPS history records" tabIndex={0}>
      <table className="tracking-table">
        <thead>
          <tr>
            <th scope="col">Point</th>
            <th scope="col">Location</th>
            <th scope="col">Time</th>
            <th scope="col">Speed</th>
            <th scope="col">Ignition</th>
            <th scope="col">Battery</th>
            <th scope="col">GPS status</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {[...rows].reverse().map((point, reverseIndex) => {
            const selected = point.id === selectedId;
            const pointNumber = rows.length - reverseIndex;
            return (
              <tr key={point.id} className={selected ? 'tracking-selected-row' : ''}>
                <td className="tracking-point-number">P{String(pointNumber).padStart(2, '0')}</td>
                <th scope="row"><MapPin size={15} aria-hidden="true" />{point.address || 'GPS position'}</th>
                <td>{extractTimePart(point.LocationTime)}</td>
                <td>{speedLabel(point)}</td>
                <td>{ignitionLabel(point.IsIgnitionOn)}</td>
                <td>{point.BatteryPercent == null ? '—' : `${point.BatteryPercent}%`}</td>
                <td><StatusBadge status={getGpsStatus(point)} /></td>
                <td>
                  <button
                    className="tracking-view-button"
                    type="button"
                    aria-label={`${selected ? 'Viewing' : 'View'} point ${pointNumber}, ${point.address || 'GPS position'} at ${extractTimePart(point.LocationTime)} on map`}
                    aria-pressed={selected}
                    onClick={() => onView(point)}
                    disabled={!getGpsCoordinates(point)}
                  >
                    <MapPin size={14} aria-hidden="true" /> {selected ? 'Viewing' : 'View'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
