import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  getEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from '../../data/api';
import { isAdmin } from '../../data/session';
import { DESIGNATIONS } from '../../utils/streams';
import { matchesSearch } from '../../utils/search';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import DeleteDialog from '../../components/DeleteDialog';
import PageHeader from '../../components/PageHeader';
import DirectoryFilters, { DirectorySelect } from '../../components/DirectoryFilters';

const empty = {
  employee_id: '',
  employee_name: '',
  designation: '',
  mobile_no: '',
  username: '',
  password: '',
  detail: '',
  attachment: '',
};

export default function Employees() {
  const admin = isAdmin();
  const [rows, setRows] = useState(() => getEmployees());
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [form, setForm] = useState(empty);
  const [invalid, setInvalid] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');
  const query = search.trim();
  const roleOptions = [...new Set([...DESIGNATIONS, ...rows.map((row) => row.designation), role])]
    .filter(Boolean)
    .sort((first, second) => first.localeCompare(second));
  const filtered = rows.filter((row) => (
    (!role || row.designation === role)
    && matchesSearch(query, row.employee_id, row.employee_name, row.designation, row.username)
  ));

  const refresh = () => setRows(getEmployees());

  function clearFilters() {
    setSearch('');
    setRole('');
  }

  const validateAdd = () => {
    const inv = {};
    if (!/^[A-Za-z0-9]{1,500}$/.test(form.employee_id)) inv.employee_id = true;
    const nameCompact = form.employee_name.replace(/\s/g, '');
    if (!/^[A-Za-z0-9]{1,200}$/.test(nameCompact)) inv.employee_name = true;
    if (!form.designation) inv.designation = true;
    if (!/^\d{1,20}$/.test(form.mobile_no)) inv.mobile_no = true;
    if (!form.username) inv.username = true;
    if (!form.password) inv.password = true;
    setInvalid(inv);
    return Object.keys(inv).length === 0;
  };

  const submitAdd = () => {
    if (!admin) return;
    if (!validateAdd()) return;
    addEmployee({ ...form, attachment: form.attachment || null });
    setShowAdd(false);
    setForm(empty);
    setSuccess('Employee added');
  };

  const submitEdit = () => {
    if (!admin || !editId) return;
    updateEmployee(editId, form);
    setShowEdit(false);
    setSuccess('Employee updated');
  };

  const doDelete = () => {
    deleteEmployee(deleteId);
    setDeleteId(null);
    setShowEdit(false);
    setSuccess('Employee deleted');
  };

  return (
    <div>
      <PageHeader title="Employees" description={`${rows.length} ${rows.length === 1 ? 'employee' : 'employees'} in the directory`}>
        {admin ? (
          <button
            type="button"
            className="ops-button ops-button-primary"
            onClick={() => {
              setForm(empty);
              setInvalid({});
              setShowAdd(true);
            }}
          >
            <Plus size={16} aria-hidden="true" /> Add employee
          </button>
        ) : null}
      </PageHeader>
      <DirectoryFilters
        noun="employees"
        placeholder="Name, employee ID, or username"
        search={search}
        onSearch={setSearch}
        shown={filtered.length}
        total={rows.length}
        onReset={role ? clearFilters : undefined}
      >
        <DirectorySelect label="Role" value={role} onChange={setRole}>
          <option value="">All roles</option>
          {roleOptions.map((item) => <option key={item} value={item}>{item}</option>)}
        </DirectorySelect>
      </DirectoryFilters>
      <div className="card">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Employee directory">
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Role</th>
                <th>Username</th>
                <th>Attachment</th>
                <th>Reports</th>
                {admin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={admin ? 8 : 7} className="empty-cell">{rows.length ? 'No matching employees.' : 'No employees in the directory.'}</td></tr>
              ) : (
                filtered.map((e, i) => (
                  <tr key={e.id}>
                    <td>{i + 1}</td>
                    <td>{e.employee_id}</td>
                    <td className="record-name">{e.employee_name}</td>
                    <td>{e.designation}</td>
                    <td>{e.username}</td>
                    <td>{e.attachment || '-'}</td>
                    <td>
                      <div className="record-actions">
                        <Link className="btn btn-info btn-sm" to={`/employees/${e.id}/attendance?name=${encodeURIComponent(e.employee_name)}`}>Attendance</Link>
                        <Link className="btn btn-info btn-sm" to={`/employees/${e.id}/work?name=${encodeURIComponent(e.employee_name)}`}>Work</Link>
                        <Link className="btn btn-info btn-sm" to={`/employees/${e.id}/inspection?name=${encodeURIComponent(e.employee_name)}`}>Inspection</Link>
                      </div>
                    </td>
                    {admin && (
                      <td>
                        <div className="record-actions">
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => {
                              setEditId(e.id);
                              setForm({
                                employee_id: e.employee_id,
                                employee_name: e.employee_name,
                                designation: e.designation,
                                mobile_no: e.mobile_no,
                                username: e.username,
                                password: e.password,
                                detail: e.detail || '',
                                attachment: e.attachment || '',
                              });
                              setShowEdit(true);
                            }}
                          >
                            Edit
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(e.id)}>Delete</button>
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

      <Modal open={showAdd} title="Add Employee" onClose={() => setShowAdd(false)}>
        <EmpForm form={form} setForm={setForm} invalid={invalid} includeAuth />
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Close</button>
          <button type="button" className="btn btn-primary" onClick={submitAdd}>Add</button>
        </div>
      </Modal>

      <Modal open={showEdit} title="Update Employee" onClose={() => setShowEdit(false)}>
        <EmpForm form={form} setForm={setForm} invalid={{}} includeAuth={false} />
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Close</button>
          <button type="button" className="btn btn-primary" onClick={submitEdit}>Update</button>
        </div>
      </Modal>

      <DeleteDialog open={!!deleteId} onCancel={() => setDeleteId(null)} onConfirm={doDelete} />
      <SuccessDialog open={!!success} title={success} onClose={() => { setSuccess(''); refresh(); }} />
    </div>
  );
}

function EmpForm({ form, setForm, invalid, includeAuth }) {
  const id = useId();
  const cls = (k) => `form-control${invalid[k] ? ' is-invalid' : ''}`;
  return (
    <>
      <div className="form-group">
        <label htmlFor={`${id}-employee-id`}>Employee ID</label>
        <input id={`${id}-employee-id`} className={cls('employee_id')} value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} />
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-employee-name`}>Employee name</label>
        <input id={`${id}-employee-name`} className={cls('employee_name')} value={form.employee_name} onChange={(e) => setForm({ ...form, employee_name: e.target.value })} />
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-designation`}>Role</label>
        <select id={`${id}-designation`} className={cls('designation')} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })}>
          <option value="">Select</option>
          {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-mobile`}>Mobile number</label>
        <input id={`${id}-mobile`} type="tel" className={cls('mobile_no')} value={form.mobile_no} onChange={(e) => setForm({ ...form, mobile_no: e.target.value })} />
      </div>
      {includeAuth ? (
        <>
          <div className="form-group">
            <label htmlFor={`${id}-username`}>Username</label>
            <input id={`${id}-username`} className={cls('username')} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor={`${id}-password`}>Password</label>
            <input id={`${id}-password`} type="password" autoComplete="new-password" className={cls('password')} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
        </>
      ) : null}
      <div className="form-group">
        <label htmlFor={`${id}-details`}>Details</label>
        <textarea id={`${id}-details`} className="form-control" rows={2} value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
      </div>
      <div className="form-group">
        <label htmlFor={`${id}-attachment`}>Attachment</label>
        <input
          id={`${id}-attachment`}
          type="file"
          className="form-control"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setForm({ ...form, attachment: f.name });
          }}
        />
      </div>
    </>
  );
}
