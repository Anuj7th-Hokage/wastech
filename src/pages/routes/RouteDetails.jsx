import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  getRouteStops,
  addRouteStop,
  deleteRouteStop,
  getBins,
  getBin,
} from '../../data/api';
import { isAdmin } from '../../data/session';
import StreamDot from '../../components/StreamDot';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import DeleteDialog from '../../components/DeleteDialog';
import PageHeader from '../../components/PageHeader';

const emptyStop = { area: '', bin_location: '', bin_id: '', start_time: '', end_time: '' };

export default function RouteDetails() {
  const { routeName: matchedName } = useParams();
  const { pathname } = useLocation();
  const segment = pathname.split('/').filter(Boolean).at(-1);
  let routeName = matchedName;
  try {
    // Decode the path once so route names can contain literal percent escapes.
    routeName = decodeURIComponent(segment);
  } catch {
    routeName = matchedName;
  }
  const admin = isAdmin();
  const [rows, setRows] = useState(() => getRouteStops(routeName));
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(emptyStop);
  const [formError, setFormError] = useState('');
  const bins = getBins('All');

  const refresh = () => setRows(getRouteStops(routeName));

  function saveStop(event) {
    event.preventDefault();
    if (!admin) return;

    const area = form.area.trim();
    const binLocation = form.bin_location.trim();
    if (!area || !binLocation) {
      setFormError('Enter an area and bin location.');
      return;
    }

    const result = addRouteStop({ ...form, area, bin_location: binLocation, route_name: routeName });
    if (!result.ok) {
      setFormError('End time must be after start time.');
      return;
    }
    setShowAdd(false);
    setSuccess('Route stop added');
  }

  return (
    <div>
      <PageHeader
        title={routeName}
        description={`${rows.length} scheduled ${rows.length === 1 ? 'stop' : 'stops'}`}
        backTo="/routes"
        backLabel="Routes"
      >
        {admin ? (
          <button
            type="button"
            className="ops-button ops-button-primary"
            onClick={() => {
              setForm(emptyStop);
              setFormError('');
              setShowAdd(true);
            }}
          >
            <Plus size={16} aria-hidden="true" /> Add stop
          </button>
        ) : null}
      </PageHeader>
      <div className="card">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Scheduled stops">
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Area</th>
                <th>Bin Location</th>
                <th>Bin No.</th>
                <th>Stream</th>
                <th>Estimated Time</th>
                {admin ? <th>Action</th> : null}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={admin ? 7 : 6} className="empty-cell">No stops scheduled for this route.</td></tr>
              ) : (
                rows.map((s, i) => {
                  const bin = getBin(s.bin_id);
                  return (
                    <tr key={s.id}>
                      <td>{i + 1}</td>
                      <td className="record-name">{s.area}</td>
                      <td>{s.bin_location}</td>
                      <td>{bin?.bin_no || '-'}</td>
                      <td><StreamDot stream={bin?.stream} /></td>
                      <td>{s.start_time} to {s.end_time}</td>
                      {admin ? (
                        <td>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(s.id)}>
                            Delete
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} title="Add stop" onClose={() => setShowAdd(false)}>
        <form onSubmit={saveStop}>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="stop-area">Area</label>
              <input id="stop-area" className="form-control" value={form.area} required onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="stop-location">Bin location</label>
              <input id="stop-location" className="form-control" value={form.bin_location} required onChange={(e) => setForm({ ...form, bin_location: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="stop-bin">Bin</label>
            <select id="stop-bin" className="form-control" value={form.bin_id} required onChange={(e) => setForm({ ...form, bin_id: e.target.value })}>
              <option value="">Select a bin</option>
              {bins.map((b) => (
                <option key={b.id} value={b.id}>{b.bin_no} · {b.stream}</option>
              ))}
            </select>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="stop-start">Start time</label>
              <input id="stop-start" type="time" className="form-control" value={form.start_time} required onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="stop-end">End time</label>
              <input id="stop-end" type="time" className="form-control" value={form.end_time} required onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add stop</button>
          </div>
        </form>
      </Modal>

      <DeleteDialog
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!admin) return;
          deleteRouteStop(deleteId);
          setDeleteId(null);
          setSuccess('Route stop deleted');
        }}
      />
      <SuccessDialog open={!!success} title={success} onClose={() => { setSuccess(''); refresh(); }} />
    </div>
  );
}
