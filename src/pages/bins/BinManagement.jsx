import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import QRCode from 'qrcode';
import {
  getBins,
  addBin,
  updateBin,
  deleteBin,
  generateBinQr,
  getActiveStreamsForBins,
  getRoutes,
} from '../../data/api';
import { isAdmin } from '../../data/session';
import { BIN_TYPES } from '../../utils/streams';
import { matchesSearch } from '../../utils/search';
import StreamDot from '../../components/StreamDot';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import DeleteDialog from '../../components/DeleteDialog';
import PageHeader from '../../components/PageHeader';
import DirectoryFilters, { DirectorySelect } from '../../components/DirectoryFilters';

const emptyForm = { bin_no: '', bin_type: '', stream: '', details: '', route_name: '' };
const binStatusTones = { Empty: 'is-online', Filled: 'is-attention', Offline: 'is-offline' };

export default function BinManagement() {
  const admin = isAdmin();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState(() => getBins());
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [qrLabel, setQrLabel] = useState('');
  const query = search.trim();
  const filtered = rows.filter((row) => {
    const matchesStatus = filter === 'All' || (row.bin_sensor === '1' && row.sensor_status === filter);
    return matchesStatus && matchesSearch(query, row.bin_no, row.bin_type, row.stream, row.details);
  });

  const streams = getActiveStreamsForBins();
  const routes = getRoutes();

  function clearFilters() {
    setSearch('');
    setFilter('All');
  }

  const submitAdd = () => {
    if (!admin) return;
    if (!form.bin_no || !form.bin_type || !form.stream || !form.route_name) return;
    addBin(form);
    setShowAdd(false);
    setForm(emptyForm);
    setSuccess('Bin added');
  };

  const submitEdit = () => {
    if (!admin || !editId) return;
    if (!form.bin_no || !form.bin_type || !form.stream) return;
    updateBin(editId, form);
    setShowEdit(false);
    setSuccess('Bin updated');
  };

  const doDelete = () => {
    if (!admin || !deleteId) return;
    deleteBin(deleteId);
    setDeleteId(null);
    setShowEdit(false);
    setSuccess('Bin deleted');
  };

  const onGenerateQr = (id) => {
    if (!admin) return;
    generateBinQr(id);
    setSuccess('QR generated');
  };

  const viewQr = async (bin) => {
    const url = await QRCode.toDataURL(bin.qrcode || bin.bin_no, { width: 220 });
    setQrLabel(bin.bin_no);
    setQrDataUrl(url);
  };

  const openEdit = (b) => {
    setEditId(b.id);
    setForm({
      bin_no: b.bin_no,
      bin_type: b.bin_type,
      stream: b.stream,
      details: b.details || '',
    });
    setShowEdit(true);
  };

  const onSuccessClose = () => {
    setSuccess('');
    setRows(getBins());
  };

  return (
    <div>
      <PageHeader title="Bin management" description="Sensor status, QR codes, and collection alerts">
        {admin ? (
          <button type="button" className="ops-button ops-button-primary" onClick={() => { setForm(emptyForm); setShowAdd(true); }}>
            <Plus size={16} aria-hidden="true" /> Add bin
          </button>
        ) : null}
      </PageHeader>

      <DirectoryFilters
        noun="bins"
        placeholder="Bin number, stream, or location"
        search={search}
        onSearch={setSearch}
        shown={filtered.length}
        total={rows.length}
        onReset={filter !== 'All' ? clearFilters : undefined}
      >
        <DirectorySelect label="Sensor status" value={filter} onChange={setFilter}>
          <option value="All">All statuses</option>
          <option>Empty</option>
          <option>Filled</option>
          <option>Offline</option>
        </DirectorySelect>
      </DirectoryFilters>

      <div className="card">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Bin directory">
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Bin No.</th>
                <th>Bin Type</th>
                <th>Stream</th>
                <th>Route</th>
                <th>Sensor status</th>
                {admin && <th>QR code</th>}
                <th>Reports</th>
                {admin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={admin ? 9 : 7} className="empty-cell">{rows.length ? 'No matching bins.' : 'No bins in the directory.'}</td></tr>
              ) : (
                filtered.map((b, i) => (
                  <tr key={b.id}>
                    <td>{i + 1}</td>
                    <td className="record-name">{b.bin_no}</td>
                    <td>{b.bin_type}</td>
                    <td><StreamDot stream={b.stream} /></td>
                    <td>{b.route_name || <span className="record-muted">—</span>}</td>
                    <td>
                      {b.bin_sensor === '1' ? (
                        <span className={`ops-status ${binStatusTones[b.sensor_status] || ''}`}>{b.sensor_status || 'No reading'}</span>
                      ) : <span className="record-muted">No sensor</span>}
                    </td>
                    {admin && (
                      <td>
                        {b.qrcode ? (
                          <button type="button" className="btn btn-info btn-sm" onClick={() => viewQr(b)}>View QR</button>
                        ) : (
                          <button type="button" className="btn btn-success btn-sm" onClick={() => onGenerateQr(b.id)}>Generate QR</button>
                        )}
                      </td>
                    )}
                    <td>
                      <Link className="btn btn-info btn-sm" to={`/bins/${b.id}/report?bin_no=${encodeURIComponent(b.bin_no)}`}>
                        View alerts
                      </Link>
                    </td>
                    {admin && (
                      <td>
                        <div className="record-actions">
                          <button type="button" className="btn btn-warning btn-sm" onClick={() => openEdit(b)}>Edit</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(b.id)}>Delete</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} title="Add Bin" onClose={() => setShowAdd(false)}>
        <BinForm form={form} setForm={setForm} streams={streams} routes={routes} showRoute />
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Close</button>
          <button type="button" className="btn btn-primary" onClick={submitAdd}>Add</button>
        </div>
      </Modal>

      <Modal open={showEdit} title="Update Bin" onClose={() => setShowEdit(false)}>
        <BinForm form={form} setForm={setForm} streams={streams} />
        <div className="modal-actions">
          <button type="button" className="btn btn-danger" onClick={() => setDeleteId(editId)}>Delete</button>
          <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Close</button>
          <button type="button" className="btn btn-primary" onClick={submitEdit}>Update</button>
        </div>
      </Modal>

      <Modal open={!!qrDataUrl} title={`QR — ${qrLabel}`} onClose={() => setQrDataUrl(null)}>
        <div className="qr-modal-body">
          {qrDataUrl ? <img src={qrDataUrl} alt={`QR for ${qrLabel}`} /> : null}
          <div>{qrLabel}</div>
        </div>
      </Modal>

      <DeleteDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={doDelete} />
      <SuccessDialog open={!!success} title={success} onClose={onSuccessClose} />
    </div>
  );
}

function BinForm({ form, setForm, streams, routes = [], showRoute = false }) {
  const id = useId();
  return (
    <>
      <div className="form-group">
        <label htmlFor={`${id}-number`}>Bin number</label>
        <input id={`${id}-number`} className="form-control" value={form.bin_no} onChange={(e) => setForm({ ...form, bin_no: e.target.value })} required />
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-type`}>Bin type</label>
        <select id={`${id}-type`} className="form-control" value={form.bin_type} onChange={(e) => setForm({ ...form, bin_type: e.target.value })}>
          <option value="">Select</option>
          {BIN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-stream`}>Stream</label>
        <select id={`${id}-stream`} className="form-control" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })}>
          <option value="">Select</option>
          {streams.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {showRoute ? (
        <div className="form-group">
          <label htmlFor={`${id}-route`}>Route</label>
          <select
            id={`${id}-route`}
            className="form-control"
            value={form.route_name || ''}
            onChange={(e) => setForm({ ...form, route_name: e.target.value })}
            required
          >
            <option value="">Select a route</option>
            {routes.map((r) => (
              <option key={r.id} value={r.route_name}>{r.route_name}</option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="form-group">
        <label htmlFor={`${id}-details`}>Details</label>
        <textarea id={`${id}-details`} className="form-control" rows={3} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
      </div>
    </>
  );
}
