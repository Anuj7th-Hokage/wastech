import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getEmployee, getInspectionsForEmployee, todayStr } from '../../data/api';
import { downloadXlsx } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function EmployeeInspection() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const name = params.get('name') || '';
  const emp = getEmployee(id) || { id: Number(id), employee_name: name };
  const [from, setFrom] = useState(todayStr());
  const [to, setTo] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = () => {
    run(() => setRows(getInspectionsForEmployee(emp, from || todayStr(), to || todayStr())));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const download = () => {
    downloadXlsx(
      `Inspection_${name || id}.xlsx`,
      rows.map((r, i) => ({
        'Sr. No.': i + 1,
        Title: r.title,
        'Inspection Date': r.inspection_date,
        'Inspection Time': r.inspection_time,
        'Complete Time': r.complete_time || '-',
        Status: r.status === '0' ? 'Pending' : 'Completed',
      }))
    );
  };

  return (
    <div>
      <PageHeader title="Employee inspections" description={emp.employee_name} backTo="/employees" backLabel="Employees" />
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField label="Start date" value={from} max={to} onChange={setFrom} />
        <ReportDateField label="End date" value={to} min={from} onChange={setTo} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Employee inspections">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Title</th>
                  <th>Inspection Date</th>
                  <th>Inspection Time</th>
                  <th>Complete Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="empty-cell">No inspections in this date range.</td></tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td className="record-name">{r.title}</td>
                      <td>{r.inspection_date}</td>
                      <td>{r.inspection_time}</td>
                      <td>{r.complete_time || '-'}</td>
                      <td>
                        <span className={`ops-status ${r.status === '0' ? 'is-attention' : 'is-online'}`}>
                          {r.status === '0' ? 'Pending' : 'Completed'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
