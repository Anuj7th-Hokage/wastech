import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { addRoute, updateRoute, deleteRoute, getRoutes } from '../../data/api';
import { isAdmin } from '../../data/session';
import { matchesSearch } from '../../utils/search';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import DeleteDialog from '../../components/DeleteDialog';
import PageHeader from '../../components/PageHeader';
import DirectoryFilters from '../../components/DirectoryFilters';

export default function RoutesPage() {
  const admin = isAdmin();
  const [rows, setRows] = useState(() => getRoutes());
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');
  const query = search.trim();
  const filtered = rows.filter((row) => matchesSearch(query, row.route_name));

  const refresh = () => setRows(getRoutes());

  return (
    <div>
      <PageHeader title="Routes" description={`${rows.length} scheduled collection ${rows.length === 1 ? 'route' : 'routes'}`}>
        {admin ? (
          <button type="button" className="ops-button ops-button-primary" onClick={() => { setName(''); setShowAdd(true); }}>
            <Plus size={16} aria-hidden="true" /> Add route
          </button>
        ) : null}
      </PageHeader>
      <DirectoryFilters
        noun="routes"
        placeholder="Route name"
        search={search}
        onSearch={setSearch}
        shown={filtered.length}
        total={rows.length}
      />
      <div className="card">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Collection routes">
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Route name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={3} className="empty-cell">{rows.length ? 'No matching routes.' : 'No collection routes yet.'}</td></tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td className="record-name">{r.route_name}</td>
                    <td>
                      <div className="record-actions">
                        <Link
                          className="btn btn-success btn-sm"
                          to={`/routes/${encodeURIComponent(r.route_name)}`}
                        >
                          View stops <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                        {admin ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-warning btn-sm"
                              onClick={() => {
                                setEditId(r.id);
                                setName(r.route_name);
                                setShowEdit(true);
                              }}
                            >
                              Edit
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(r.id)}>
                              Delete
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} title="Add Route" onClose={() => setShowAdd(false)}>
        <div className="form-group">
          <label htmlFor="new-route-name">Route name</label>
          <input id="new-route-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Close</button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!admin || !name.trim()) return;
              const res = addRoute(name.trim());
              if (!res.ok) {
                alert('Route already exists');
                return;
              }
              setShowAdd(false);
              setSuccess('Route added');
            }}
          >
            Add
          </button>
        </div>
      </Modal>

      <Modal open={showEdit} title="Update Route" onClose={() => setShowEdit(false)}>
        <div className="form-group">
          <label htmlFor="edit-route-name">Route name</label>
          <input id="edit-route-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Close</button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!admin || !name.trim()) return;
              const res = updateRoute(editId, name.trim());
              if (!res.ok && res.reason === 'exists') {
                alert('Route already exists');
                return;
              }
              setShowEdit(false);
              setSuccess('Route updated');
            }}
          >
            Update
          </button>
        </div>
      </Modal>

      <DeleteDialog
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!admin) return;
          deleteRoute(deleteId);
          setDeleteId(null);
          setSuccess('Route deleted');
        }}
      />
      <SuccessDialog open={!!success} title={success} onClose={() => { setSuccess(''); refresh(); }} />
    </div>
  );
}
