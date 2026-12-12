import { useEffect, useReducer, useState } from 'react';
import { findVehicleByImeiOrNo, getGpsByDate, getLatestGps, getVehicle, getVehicles } from './api';
import { calendarDateFromTs } from '../utils/dates';

const gpsEndpoint = import.meta.env.VITE_GPS_API_URL?.trim();
export const GPS_SOURCE = gpsEndpoint ? 'live' : 'demo';

const REFRESH_MS = 15_000;
const REQUEST_TIMEOUT_MS = 10_000;
const STALE_POSITION_MS = 120_000;
const emptyRequest = { key: '', points: [], updatedAt: null, error: null };

export function vehicleTrackingUrl(vehicle) {
  if (vehicle?.id == null) return '/vehicles/track';
  const query = new URLSearchParams({ vehicleId: vehicle.id });
  return `/vehicles/track?${query}`;
}

export function resolveTrackedVehicle(params) {
  const id = params.get('vehicleId') || params.get('id');
  if (id) return getVehicle(id);

  const imei = params.get('imei');
  const vehicleNo = params.get('vehicleNo');
  if (imei || vehicleNo) return findVehicleByImeiOrNo(vehicleNo, imei);

  const vehicles = getVehicles();
  return vehicles.find((vehicle) => vehicle.imei) ?? vehicles[0] ?? null;
}

function readNumber(value) {
  if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function getGpsCoordinates(point) {
  if (!point) return null;
  const lat = readNumber(point.Latitude ?? point.latitude ?? point.lat);
  const lng = readNumber(point.longitude ?? point.Longitude ?? point.lng);
  if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

export function getGpsStatus(point, telemetry) {
  if (telemetry?.loading) return 'connecting';
  if (telemetry?.error) return 'unavailable';

  const status = String(point?.DeviceStatus ?? '').toLowerCase();
  if (status === 'offline') return status;
  if (telemetry?.source === 'live' && point && Math.abs(Date.now() - Date.parse(point.LocationTime)) > STALE_POSITION_MS) {
    return 'stale';
  }
  return status === 'online' ? status : 'unknown';
}

function normalizePoint(point) {
  if (!point || typeof point !== 'object') return null;
  const vehicleId = readNumber(point.vehicleId);
  const coordinates = getGpsCoordinates(point);
  const { LocationTime, DeviceStatus, IsIgnitionOn, IgnitionChangeTime } = point;
  const hasLocationTime = typeof LocationTime === 'string' && Number.isFinite(Date.parse(LocationTime));
  if (!Number.isInteger(vehicleId) || !hasLocationTime) return null;

  const status = typeof DeviceStatus === 'string' ? DeviceStatus.trim().toLowerCase() : '';
  const ignition = typeof IsIgnitionOn === 'string' ? IsIgnitionOn.trim().toLowerCase() : IsIgnitionOn;
  const knownIgnition = [true, false, 'true', 'false'].includes(ignition);
  const battery = readNumber(point.BatteryPercent);
  const speed = readNumber(point.Speed);

  return {
    id: typeof point.id === 'string' || Number.isFinite(point.id) ? point.id : `${vehicleId}:${LocationTime}`,
    vehicleId,
    Latitude: coordinates?.[0] ?? null,
    longitude: coordinates?.[1] ?? null,
    LocationTime,
    DeviceStatus: status === 'online' || status === 'offline' ? status : 'unknown',
    IsIgnitionOn: knownIgnition ? ignition === true || ignition === 'true' : null,
    IgnitionChangeTime: typeof IgnitionChangeTime === 'string' ? IgnitionChangeTime : null,
    BatteryPercent: battery != null && battery >= 0 && battery <= 100 ? battery : null,
    Speed: speed != null && speed >= 0 ? speed : null,
    address: typeof point.address === 'string' ? point.address : '',
  };
}

async function requestGps(vehicleId, date, signal) {
  const url = new URL(gpsEndpoint, window.location.origin);
  if (date) {
    url.searchParams.set('date', date);
    url.searchParams.set('vehicleId', vehicleId);
  }
  const response = await fetch(url, { signal, cache: 'no-store', headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`GPS service returned HTTP ${response.status}.`);
  const payload = await response.json();
  if (!Array.isArray(payload?.points)) throw new Error('GPS service returned an invalid response.');

  const points = payload.points.map(normalizePoint).filter(Boolean);
  if (payload.points.length && !points.length) throw new Error('GPS service returned no valid records.');
  return points;
}

function useGpsRequest({ enabled, vehicleId, date, poll = false }) {
  const [result, setResult] = useState(emptyRequest);
  const [revision, refresh] = useReducer((previous) => previous + 1, 0);
  const key = `${vehicleId ?? ''}:${date ?? ''}`;

  useEffect(() => {
    if (!gpsEndpoint || !enabled) return;
    let stopped = false;
    let controller;
    let retryTimer;

    async function load() {
      controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const points = await requestGps(vehicleId, date, controller.signal);
        if (!stopped) setResult({ key, points, updatedAt: Date.now(), error: null });
      } catch (error) {
        if (stopped) return;
        const message = controller.signal.aborted ? 'The GPS service took too long to respond.' : error.message;
        setResult((previous) => ({
          ...(previous.key === key ? previous : emptyRequest),
          key,
          error: message || 'The GPS service could not be reached.',
        }));
      } finally {
        window.clearTimeout(abortTimer);
        if (!stopped && poll) retryTimer = window.setTimeout(load, REFRESH_MS);
      }
    }

    void load();
    return () => {
      stopped = true;
      window.clearTimeout(retryTimer);
      controller?.abort();
    };
  }, [date, enabled, key, poll, revision, vehicleId]);

  const matches = Boolean(gpsEndpoint && enabled && result.key === key);
  return {
    ...(matches ? result : emptyRequest),
    loading: Boolean(gpsEndpoint && enabled && !matches),
    refresh,
  };
}

export function useFleetTelemetry(vehicles) {
  const active = vehicles.filter(Boolean);
  const request = useGpsRequest({ enabled: active.length > 0, poll: true });
  const latestByVehicleId = {};

  if (GPS_SOURCE === 'live') {
    const ids = new Set(active.map((vehicle) => vehicle.id));
    for (const point of request.points) {
      if (!ids.has(point.vehicleId)) continue;
      const existing = latestByVehicleId[point.vehicleId];
      if (!existing || Date.parse(point.LocationTime) > Date.parse(existing.LocationTime)) {
        latestByVehicleId[point.vehicleId] = point;
      }
    }
  } else {
    for (const vehicle of active) {
      const point = getLatestGps(vehicle.imei);
      if (point) latestByVehicleId[vehicle.id] = point;
    }
  }

  return {
    source: GPS_SOURCE,
    latestByVehicleId,
    loading: request.loading,
    error: request.error,
    updatedAt: request.updatedAt,
    refresh: request.refresh,
  };
}

export function useVehicleGpsHistory(vehicle, date) {
  const vehicleId = vehicle?.id;
  const enabled = Boolean(vehicleId != null && date);
  const request = useGpsRequest({ enabled, date, vehicleId });
  const rows = GPS_SOURCE === 'live'
    ? request.points
      .filter((point) => point.vehicleId === vehicleId && calendarDateFromTs(point.LocationTime) === date)
      .sort((a, b) => Date.parse(a.LocationTime) - Date.parse(b.LocationTime))
    : enabled && vehicle.imei ? getGpsByDate(vehicle.imei, date) : [];

  return { rows, loading: request.loading, error: request.error, refresh: request.refresh };
}
