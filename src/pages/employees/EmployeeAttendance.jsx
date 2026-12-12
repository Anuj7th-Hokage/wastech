import { useEffect, useId, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  getAttendanceForEmployee,
  addAttendance,
  updateAttendance,
  deleteAttendance,
  getEmployeeName,
  todayStr,
} from '../../data/api';
import { isAdmin } from '../../data/session';
import { downloadXlsx } from '../../utils/download';
import Modal from '../../components/Modal';
import SuccessDialog from '../../components/SuccessDialog';
import DeleteDialog from '../../components/DeleteDialog';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function EmployeeAttendance() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const name = params.get('name') || getEmployeeName(Number(id));
  const admin = isAdmin();
  const [from, setFrom] = useState(todayStr());
  const [to, setTo] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ date: todayStr(), time_in: '', time_out: '' });
  const { loading, run } = useDelayedLoad();

  const load = (f = from, t = to) => {
    run(() => setRows(getAttendanceForEmployee(id, f || todayStr(), t || todayStr())));
  };

  useEffect(() => {
    load(todayStr(), todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const download = () => {
    downloadXlsx(
      `Attendance_${name || id}.xlsx`,
      rows.map((r) => ({
        Date: r.date,
        'In Time': r.time_in,
        'Out Time': r.time_out,
        'Employee Name': name || r.employee_name,
      }))
    );
  };

  function addRecord() {
    if (!admin || !form.date || !form.time_in || !form.time_out) return;
    addAttendance({ employee_id: Number(id), ...form });
    setShowAdd(false);
    setSuccess('Attendance added');
  }

  function updateRecord() {
    if (!admin || editId == null) return;
    updateAttendance(editId, form);
    setShowEdit(false);
    setSuccess('Attendance updated');
  }

  return (
    <div>
      <PageHeader title="Employee attendance" description={name} backTo="/employees" backLabel="Employees">
        {admin ? (
          <button
            type="button"
            className="ops-button ops-button-primary"
            onClick={() => {
              setForm({ date: todayStr(), time_in: '', time_out: '' });
              setShowAdd(true);
            }}
          >
            <Plus size={16} aria-hidden="true" /> Add attendance
          </button>
        ) : null}
      </PageHeader>
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField label="Start date" value={from} max={to} onChange={setFrom} />
        <ReportDateField label="End date" value={to} min={from} onChange={setTo} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Attendance records">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Date</th>
                  <th>In Time</th>
                  <th>Out Time</th>
                  {admin ? <th>Action</th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={admin ? 5 : 4} className="empty-cell">No attendance in this date range.</td></tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>{r.date}</td>
                      <td>{r.time_in}</td>
                      <td>{r.time_out}</td>
                      {admin ? (
                        <td>
                          <div className="record-actions">
                            <button
                              type="button"
                              className="btn btn-warning btn-sm"
                              onClick={() => {
                                setEditId(r.id);
                                setForm({
                                  date: r.date,
                                  time_in: r.time_in?.slice(0, 5) ?? '',
                                  time_out: r.time_out?.slice(0, 5) ?? '',
                                });
                                setShowEdit(true);
                              }}
                            >
                              Edit
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(r.id)}>Delete</button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={showAdd} title="Add attendance" onClose={() => setShowAdd(false)}>
        <AttendanceForm form={form} setForm={setForm} includeDate onSave={addRecord} onCancel={() => setShowAdd(false)} />
      </Modal>

      <Modal open={showEdit} title="Update attendance" onClose={() => setShowEdit(false)}>
        <AttendanceForm form={form} setForm={setForm} onSave={updateRecord} onCancel={() => setShowEdit(false)} />
      </Modal>

      <DeleteDialog
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!admin) return;
          deleteAttendance(deleteId);
          setDeleteId(null);
          setSuccess('Attendance deleted');
        }}
      />
      <SuccessDialog open={!!success} title={success} onClose={() => { setSuccess(''); load(); }} />
    </div>
  );
}

function AttendanceForm({ form, setForm, includeDate = false, onSave, onCancel }) {
  const id = useId();

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(); }}>
      {includeDate && (
        <div className="form-group">
          <label htmlFor={id + '-date'}>Date</label>
          <input
            id={id + '-date'}
            type="date"
            className="form-control"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
            required
          />
        </div>
      )}
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor={id + '-in'}>Check-in time</label>
          <input
            id={id + '-in'}
            type="time"
            className="form-control"
            value={form.time_in}
            onChange={(event) => setForm({ ...form, time_in: event.target.value })}
            required={includeDate}
          />
        </div>
        <div className="form-group">
          <label htmlFor={id + '-out'}>Check-out time</label>
          <input
            id={id + '-out'}
            type="time"
            className="form-control"
            value={form.time_out}
            onChange={(event) => setForm({ ...form, time_out: event.target.value })}
            required={includeDate}
          />
        </div>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">{includeDate ? 'Add attendance' : 'Save changes'}</button>
      </div>
    </form>
  );
}
