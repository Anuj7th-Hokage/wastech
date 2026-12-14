import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin, Navigation, Pause, Play, Route, Trash2, Truck, Users } from 'lucide-react';
import MapView from '../components/MapView';
import {
  getBinStatusCounts,
  getBins,
  getRouteStops,
  getTodayAttendanceByShift,
  getTodayRouteClearance,
  getVehicles,
  todayStr,
} from '../data/api';
import { binsOnDemoRoute, getDemoFleetRoute } from '../data/demoFleet';
import { getGpsCoordinates, getGpsStatus, useFleetTelemetry, vehicleTrackingUrl } from '../data/fleet';
import { isAdmin } from '../data/session';
import CollectionChart from './CollectionChart';
import {
  AttendancePanel,
  BinStatusPanel,
  MusterExport,
  RouteClearancePanel,
} from './DashboardAnalytics';
import './Dashboard.css';

const numberFormat = new Intl.NumberFormat('en-IN');
const dashboardDate = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function StatCard({ label, value, description, icon: Icon, tone, to }) {
  return (
    <Link className="ops-panel dashboard-stat" to={to}>
      <span className="dashboard-stat-head">
        <span className={`dashboard-stat-icon dashboard-stat-${tone}`}>
          <Icon size={19} aria-hidden="true" />
        </span>
        <span className="dashboard-stat-label">{label}</span>
        <ArrowUpRight size={16} className="dashboard-stat-arrow" aria-hidden="true" />
      </span>
      <strong>{value}</strong>
      <span className="dashboard-stat-description">{description}</span>
    </Link>
  );
}

function FleetPanel({ tracked, telemetry }) {
  const { source, latestByVehicleId, loading, error, updatedAt, refresh } = telemetry;
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const markers = tracked.flatMap((vehicle) => {
    const point = latestByVehicleId[vehicle.id];
    const route = source === 'demo' ? getDemoFleetRoute(vehicle.id) : undefined;
    const position = route?.positionNow() ?? getGpsCoordinates(point);
    if (!position) return [];
    return [{
      id: vehicle.id,
      position,
      route,
      title: vehicle.vehicle_no,
      subtitle: route?.name ?? (point?.address || vehicle.vehicle_name),
      status: route ? 'online' : getGpsStatus(point, telemetry),
      href: vehicleTrackingUrl(vehicle),
    }];
  });
  const roadRoutes = markers.filter((marker) => marker.route).map(({ id, route }) => ({
    id,
    positions: route.positions,
    colors: route.colors,
  }));
  const bins = source === 'demo'
    ? markers.flatMap((marker) => (
      marker.route
        ? binsOnDemoRoute(marker.route, getRouteStops(marker.route.collectionRoute), getBins())
        : []
    ))
    : [];
  const isSimulated = roadRoutes.length > 0;

  let status = isSimulated ? { tone: 'is-demo', text: playing ? 'Live simulation' : 'Simulation paused' } : null;
  if (source === 'live') {
    if (error) status = { tone: 'is-offline', text: 'GPS unavailable' };
    else if (loading || !updatedAt) status = { tone: 'is-offline', text: 'Connecting GPS' };
    else status = { tone: 'is-online', text: 'Live GPS' };
  }

  return (
    <section className="ops-panel dashboard-fleet" aria-labelledby="fleet-overview">
      <div className="ops-panel-heading dashboard-fleet-heading">
        <div>
          <h2 id="fleet-overview">Live GPS map</h2>
          <p>{numberFormat.format(markers.length)} {markers.length === 1 ? 'tracked vehicle' : 'tracked vehicles'} on separate routes{isSimulated && bins.length ? ` · ${bins.length} bins` : ''}</p>
        </div>
        <div className="dashboard-fleet-actions">
          {status && <span className={`ops-status ${status.tone}`} role="status">{status.text}</span>}
          {isSimulated && (
            <button
              type="button"
              className="ops-button dashboard-fleet-playback"
              aria-label={playing ? 'Pause live GPS simulation' : 'Play live GPS simulation'}
              onClick={() => setPlaying((current) => !current)}
            >
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {playing ? 'Pause' : 'Play'}
            </button>
          )}
        </div>
      </div>
      <MapView
        markers={markers}
        roadRoutes={roadRoutes}
        bins={bins}
        playing={playing}
        motionDuration={source === 'live' ? 1000 : 0}
        streetToggle
        compact
        className="dashboard-map"
        label="Live GPS map of Rajiv Gandhi International Airport"
      />
      {error && (
        <div className="dashboard-feed-error" role="status">
          <span>{error}</span>
          <button type="button" onClick={refresh}>Retry GPS</button>
        </div>
      )}
      {tracked.length ? (
        <div className="dashboard-fleet-vehicles" aria-label="Live GPS tracked vehicles">
          {tracked.slice(0, 3).map((vehicle) => {
            const point = latestByVehicleId[vehicle.id];
            const route = markers.find((marker) => marker.id === vehicle.id)?.route;
            const status = getGpsStatus(point, telemetry);
            const online = Boolean(route) || status === 'online';
            let deviceStatus = 'No signal';
            if (route) deviceStatus = `${route.collectionRoute} · ${route.name}`;
            else if (status === 'unavailable' && point) deviceStatus = 'Last report';
            else if (online) deviceStatus = 'Online';
            else if (status === 'stale') deviceStatus = 'Stale position';
            else if (status === 'offline') deviceStatus = 'Offline';
            return (
              <Link
                className={`dashboard-fleet-vehicle${route ? ` fleet-tone-${route.tone}` : ''}`}
                key={vehicle.id}
                to={vehicleTrackingUrl(vehicle)}
                aria-label={`View ${vehicle.vehicle_no} tracking, ${deviceStatus.toLowerCase()}`}
              >
                <span className="dashboard-fleet-vehicle-icon"><Truck size={16} aria-hidden="true" /></span>
                <span className="dashboard-fleet-vehicle-details">
                  <strong>{vehicle.vehicle_no}</strong>
                  <small className={online ? 'is-online' : ''}>{deviceStatus}</small>
                </span>
                <ArrowUpRight className="dashboard-fleet-vehicle-arrow" size={14} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="dashboard-fleet-empty">No vehicles with live GPS tracking.</p>
      )}
    </section>
  );
}

export default function Dashboard() {
  const attendance = getTodayAttendanceByShift();
  const bins = getBinStatusCounts();
  const routes = getTodayRouteClearance();
  const vehicles = getVehicles();
  const telemetry = useFleetTelemetry(vehicles);
  const linkedVehicles = vehicles.filter((vehicle) => vehicle.imei || telemetry.latestByVehicleId[vehicle.id]);
  const onlineVehicle = linkedVehicles.find((vehicle) => {
    const point = telemetry.latestByVehicleId[vehicle.id];
    return getGpsStatus(point, telemetry) === 'online' && getGpsCoordinates(point);
  });
  const routeCount = routes.completed + routes.inProgress;
  const checkIns = Object.values(attendance.chart).flatMap((shift) => Object.values(shift));
  const attendanceCount = checkIns.reduce((sum, count) => sum + count, 0);
  const date = todayStr();

  const stats = [
    { label: 'Live GPS vehicles', value: linkedVehicles.length, description: 'Vehicles with live tracking', icon: Truck, tone: 'accent', to: '/vehicles/track' },
    { label: 'Shift check-ins', value: attendanceCount, description: 'Across today’s 3 shifts', icon: Users, tone: 'slate', to: '/employees' },
    { label: 'Monitored bins', value: bins.Filled + bins.Empty + bins.Offline, description: `${bins.Filled} filled · ${bins.Offline} offline`, icon: Trash2, tone: 'amber', to: '/bins' },
    {
      label: 'Route completion',
      value: routeCount ? `${Math.round(100 * routes.completed / routeCount)}%` : '—',
      description: routeCount ? `${routes.completed} of ${routeCount} routes completed` : 'No routes reported today',
      icon: Route,
      tone: 'sky',
      to: '/work-reports',
    },
  ];

  return (
    <div className="operations-dashboard">
      <header className="ops-page-heading dashboard-page-heading">
        <div>
          <h1>Operations dashboard</h1>
          <p><MapPin size={15} aria-hidden="true" /> Rajiv Gandhi International Airport, Hyderabad, India</p>
        </div>
        <div className="dashboard-heading-actions">
          <time className="dashboard-date" dateTime={date}>
            <CalendarDays size={16} aria-hidden="true" />
            {dashboardDate.format(new Date(`${date}T12:00:00`))}
          </time>
          <Link className="ops-button ops-button-primary" to={vehicleTrackingUrl(onlineVehicle)}>
            <Navigation size={16} aria-hidden="true" /> Track live GPS
          </Link>
        </div>
      </header>
      <section className="dashboard-stats" aria-label="Operations at a glance">
        {stats.map(({ value, ...stat }) => (
          <StatCard key={stat.label} {...stat} value={typeof value === 'number' ? numberFormat.format(value) : value} />
        ))}
      </section>
      <MusterExport />
      <div className="dashboard-grid">
        <CollectionChart />
        <BinStatusPanel bins={bins} canManage={isAdmin()} />
      </div>
      <FleetPanel tracked={linkedVehicles} telemetry={telemetry} />
      <div className="dashboard-grid">
        <AttendancePanel attendance={attendance} />
        <RouteClearancePanel routes={routes} />
      </div>
    </div>
  );
}
