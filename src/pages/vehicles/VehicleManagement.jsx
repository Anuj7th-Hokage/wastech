import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Map, MapPin, Pencil, Plus, Radio, SatelliteDish, Search, Trash2, Truck,
} from 'lucide-react';
import { addVehicle, deleteVehicle, getVehicles, todayStr, updateVehicle } from '../../data/api';
import { getGpsCoordinates, getGpsStatus, useFleetTelemetry, vehicleTrackingUrl } from '../../data/fleet';
import { isAdmin } from '../../data/session';
import { calendarDateFromTs, extractTimePart } from '../../utils/dates';
import { matchesSearch } from '../../utils/search';
import DeleteDialog from '../../components/DeleteDialog';
import DirectoryFilters, { DirectorySelect } from '../../components/DirectoryFilters';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import './VehicleManagement.css';

const emptyForm = { id: null, vehicle_no: '', vehicle_name: '', details: '', attachment: '' };
const reportDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function matchesQuery(vehicle, query) {
  if (!query) return true;
  const registration = vehicle.vehicle_no.toLowerCase().replace(/\s/g, '');
  return registration.includes(query.replace(/\s/g, ''))
    || matchesSearch(query, vehicle.vehicle_no, vehicle.vehicle_name, vehicle.details);
}

function getDeviceStatus(linked, point, telemetry) {
  if (!linked) return { text: 'No GPS linked', tone: 'is-offline' };
  const status = getGpsStatus(point, telemetry);
  const statuses = {
    online: { text: 'Online', tone: 'is-online' },
    offline: { text: 'Offline', tone: 'is-offline' },
    stale: { text: 'Stale position', tone: 'is-attention' },
    connecting: { text: 'Checking GPS', tone: 'is-offline' },
    unavailable: { text: 'GPS unavailable', tone: 'is-offline' },
    unknown: { text: 'Waiting for GPS', tone: 'is-offline' },
  };
  return statuses[status];
}

function formatReportTime(timestamp) {
  const date = calendarDateFromTs(timestamp);
  const time = extractTimePart(timestamp);
  const localDate = new Date(`${date}T12:00:00`);
  if (date === todayStr() || Number.isNaN(localDate.getTime())) return time;
  return `${reportDate.format(localDate)}, ${time}`;
}

export default function VehicleManagement() {
  const admin = isAdmin();
  const [rows, setRows] = useState(getVehicles);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [success, setSuccess] = useState('');
  const telemetry = useFleetTelemetry(rows);
  const closeSuccess = useCallback(() => setSuccess(''), []);
  const query = search.trim().toLowerCase();

  const directory = rows.map((vehicle) => {
    const point = telemetry.latestByVehicleId[vehicle.id];
    const linked = Boolean(vehicle.imei || point);
    return { vehicle, linked, point, status: getDeviceStatus(linked, point, telemetry) };
  });
  const linkedVehicles = directory.filter((item) => item.linked);
  const onlineVehicles = directory.filter((item) => item.status.tone === 'is-online');
  const mapVehicle = onlineVehicles.find((item) => getGpsCoordinates(item.point))
    ?? linkedVehicles.find((item) => getGpsCoordinates(item.point))
    ?? linkedVehicles[0];
  const filtered = directory.filter(({ vehicle, linked }) => {
    const matchesFilter = filter === 'all' || linked === (filter === 'linked');
    return matchesFilter && matchesQuery(vehicle, query);
  });

  function clearFilters() {
    setSearch('');
    setFilter('all');
  }

  function saveVehicle(event) {
    event.preventDefault();
    if (!admin || !form?.vehicle_no.trim() || !form.vehicle_name.trim()) return;
    const changes = { ...form, vehicle_no: form.vehicle_no.trim(), vehicle_name: form.vehicle_name.trim() };
    if (form.id == null) addVehicle(changes);
    else updateVehicle(form.id, changes);
    setRows(getVehicles());
    setSuccess(form.id == null ? 'Vehicle added' : 'Vehicle updated');
    setForm(null);
  }

  function removeVehicle() {
    if (!admin || !deleteTarget) return;
    deleteVehicle(deleteTarget.id);
    setRows(getVehicles());
    setDeleteTarget(null);
    setSuccess('Vehicle deleted');
  }

  return (
    <div className="fleet-directory">
      <header className="ops-page-heading">
        <div>
          <h1>Vehicle reports</h1>
          <p>Review fleet records and track GPS-equipped vehicles.</p>
        </div>
        <div className="fleet-directory-actions">
          {mapVehicle && (
            <Link to={vehicleTrackingUrl(mapVehicle.vehicle)} className="ops-button">
              <Map size={16} aria-hidden="true" /> Open tracking map
            </Link>
          )}
          {admin && (
            <button type="button" className="ops-button ops-button-primary" onClick={() => setForm(emptyForm)}>
              <Plus size={17} aria-hidden="true" /> Add vehicle
            </button>
          )}
        </div>
      </header>

      <dl className="fleet-directory-summary" aria-label="Fleet overview">
        <FleetFigure Icon={Truck} label="Registered vehicles" value={rows.length} />
        <FleetFigure Icon={SatelliteDish} label="GPS equipped" value={linkedVehicles.length} />
        <FleetFigure Icon={Radio} label="Reported online" value={telemetry.loading || telemetry.error ? '—' : onlineVehicles.length} />
      </dl>

      <section className="ops-panel fleet-directory-panel" aria-labelledby="fleet-directory-heading">
        <div className="fleet-directory-toolbar">
          <div className="fleet-directory-title">
            <h2 id="fleet-directory-heading">Fleet directory</h2>
          </div>
          <DirectoryFilters
            noun="vehicles"
            placeholder="Registration, name, or details"
            search={search}
            onSearch={setSearch}
            shown={filtered.length}
            total={rows.length}
            onReset={filter !== 'all' ? clearFilters : undefined}
          >
            <DirectorySelect label="GPS link" value={filter} onChange={setFilter}>
              <option value="all">All vehicles</option>
              <option value="linked">GPS linked</option>
              <option value="unlinked">No GPS linked</option>
            </DirectorySelect>
          </DirectoryFilters>
        </div>

        {telemetry.error && (
          <div className="fleet-directory-notice" role="status">
            <Radio size={16} aria-hidden="true" />
            <span>GPS service unavailable</span>
            <button type="button" className="ops-button" onClick={telemetry.refresh}>Retry</button>
          </div>
        )}

        {filtered.length > 0 ? (
          <table className="fleet-directory-table" role="table" aria-label="Registered vehicles">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Vehicle</th>
                <th scope="col" role="columnheader">GPS status</th>
                <th scope="col" role="columnheader">Details</th>
                <th scope="col" role="columnheader">Actions</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {filtered.map((item) => (
                <VehicleRow
                  key={item.vehicle.id}
                  {...item}
                  admin={admin}
                  onEdit={setForm}
                  onDelete={setDeleteTarget}
                />
              ))}
            </tbody>
          </table>
        ) : (
          <div className="fleet-directory-empty">
            <span><Search size={23} aria-hidden="true" /></span>
            <h3>{rows.length ? 'No matching vehicles' : 'No vehicles registered'}</h3>
          </div>
        )}
      </section>

      <Modal open={Boolean(form)} title={form?.id == null ? 'Add vehicle' : 'Update vehicle'} onClose={() => setForm(null)}>
        {form && <VehicleForm form={form} setForm={setForm} onSave={saveVehicle} />}
      </Modal>
      <DeleteDialog
        open={Boolean(deleteTarget)}
        message={deleteTarget ? `Delete ${deleteTarget.vehicle_name} (${deleteTarget.vehicle_no}) from the fleet?` : undefined}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={removeVehicle}
      />
      <SuccessDialog open={Boolean(success)} title={success} onClose={closeSuccess} />
    </div>
  );
}

function FleetFigure({ Icon, label, value }) {
  return (
    <div className="ops-panel fleet-directory-figure">
      <dt><span><Icon size={17} aria-hidden="true" /></span>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function VehicleRow({ vehicle, linked, point, status, admin, onEdit, onDelete }) {
  const { vehicle_no: registration, vehicle_name: name, details, attachment } = vehicle;
  return (
    <tr role="row">
      <th scope="row" role="rowheader">
        <div className="fleet-directory-identity">
          <span className="fleet-directory-vehicle-icon"><Truck size={19} aria-hidden="true" /></span>
          <span><strong>{registration}</strong><small>{name}</small></span>
        </div>
      </th>
      <td role="cell">
        <span className={`ops-status ${status.tone}`}>{status.text}</span>
        {point?.LocationTime && (
          <time className="fleet-directory-last-report" dateTime={point.LocationTime}>
            Last report {formatReportTime(point.LocationTime)}
          </time>
        )}
      </td>
      <td className="fleet-directory-details" role="cell">
        {details && <span>{details}</span>}
        {attachment && (
          <span className="fleet-directory-attachment">
            <FileText size={14} aria-hidden="true" />
            <span>{attachment}</span>
          </span>
        )}
        {!details && !attachment && '—'}
      </td>
      <td role="cell">
        <div className="fleet-directory-row-actions">
          {linked ? (
            <Link
              to={vehicleTrackingUrl(vehicle)}
              className="ops-button fleet-directory-track"
              aria-label={`View tracking for ${registration}`}
            >
              <MapPin size={15} aria-hidden="true" /> View tracking
            </Link>
          ) : (
            <button type="button" className="ops-button fleet-directory-track" disabled>
              <MapPin size={15} aria-hidden="true" /> View tracking
            </button>
          )}
          {admin && (
            <>
              <button
                type="button"
                className="ops-button ops-button-icon"
                onClick={() => onEdit({ ...emptyForm, ...vehicle, attachment: attachment || '' })}
                aria-label={`Edit ${registration}`}
                title="Edit vehicle"
              >
                <Pencil size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ops-button ops-button-icon fleet-directory-delete"
                onClick={() => onDelete(vehicle)}
                aria-label={`Delete ${registration}`}
                title="Delete vehicle"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

function VehicleForm({ form, setForm, onSave }) {
  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <form className="fleet-directory-form" onSubmit={onSave}>
      <div className="form-group">
        <label htmlFor="fleet-registration">Vehicle number</label>
        <input
          id="fleet-registration"
          className="form-control"
          value={form.vehicle_no}
          onChange={(event) => change('vehicle_no', event.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="fleet-vehicle-name">Vehicle name</label>
        <input
          id="fleet-vehicle-name"
          className="form-control"
          value={form.vehicle_name}
          onChange={(event) => change('vehicle_name', event.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="fleet-vehicle-details">Details</label>
        <textarea
          id="fleet-vehicle-details"
          className="form-control"
          rows={2}
          value={form.details}
          onChange={(event) => change('details', event.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="fleet-vehicle-attachment">Attachment</label>
        <input
          id="fleet-vehicle-attachment"
          type="file"
          className="form-control"
          onChange={(event) => change('attachment', event.target.files?.[0]?.name || form.attachment)}
        />
        {form.attachment && <small>{form.attachment}</small>}
      </div>
      <div className="modal-actions">
        <button type="button" className="ops-button" onClick={() => setForm(null)}>Cancel</button>
        <button
          type="submit"
          className="ops-button ops-button-primary"
          disabled={!form.vehicle_no.trim() || !form.vehicle_name.trim()}
        >
          {form.id == null ? 'Add vehicle' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
