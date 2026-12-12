import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getEmployeeName, getWorksForEmployee, todayStr } from '../../data/api';
import { downloadXlsx } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function EmployeeWork() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const name = params.get('name') || getEmployeeName(Number(id));
  const [from, setFrom] = useState(todayStr());
  const [to, setTo] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = () => {
    run(() => setRows(getWorksForEmployee(name, from || todayStr(), to || todayStr())));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, name]);

  const download = () => {
    downloadXlsx(
      `Work_${name || id}.xlsx`,
      rows.map((r, i) => ({
        'Sr. No.': i + 1,
        Title: r.title,
        Date: r.date,
        Status: r.status === '0' ? 'Not Completed' : 'Completed',
        Route: r.route,
      }))
    );
  };

  return (
    <div>
      <PageHeader title="Employee work report" description={name} backTo="/employees" backLabel="Employees" />
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField label="Start date" value={from} max={to} onChange={setFrom} />
        <ReportDateField label="End date" value={to} min={from} onChange={setTo} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Employee work records">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Route</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={5} className="empty-cell">No work reports in this date range.</td></tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td className="record-name">{r.title}</td>
                      <td>{r.date}</td>
                      <td>
                        <span className={`ops-status ${r.status === '0' ? 'is-attention' : 'is-online'}`}>
                          {r.status === '0' ? 'In progress' : 'Completed'}
                        </span>
                      </td>
                      <td>{r.route}</td>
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
