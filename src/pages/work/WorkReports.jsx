import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getWorksByDate, todayStr } from '../../data/api';
import { downloadXlsx } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function WorkReports() {
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = (d = date) => {
    run(() => setRows(getWorksByDate(d || todayStr())));
  };

  useEffect(() => {
    load(todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = () => {
    downloadXlsx(
      `WorkReports_${date}.xlsx`,
      rows.map((r, i) => ({
        'Sr. No.': i + 1,
        Team: `${r.driver}, ${r.binHandler_1}, ${r.binHandler_2}, ${r.binHandler_3}`,
        Supervisor: r.supervisor,
        Title: r.title,
        Date: r.date,
        Status: r.status === '0' ? 'Not Completed' : 'Completed',
        Route: r.route,
      }))
    );
  };

  return (
    <div>
      <PageHeader title="Work reports" description="Collection runs and route checklists" />
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField value={date} onChange={setDate} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Collection work reports">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Collection run</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Supervisor</th>
                  <th>Team</th>
                  <th>Checklist</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={8} className="empty-cell">No collection runs on this date.</td></tr>
                ) : (
                  rows.map((r, i) => {
                    const q = new URLSearchParams({
                      title: r.title,
                      route_name: r.route,
                      driver: r.driver,
                      binHandler_1: r.binHandler_1,
                      binHandler_2: r.binHandler_2,
                      binHandler_3: r.binHandler_3,
                      supervisor: r.supervisor,
                      date: r.date,
                    });
                    return (
                      <tr key={r.id}>
                        <td>{i + 1}</td>
                        <td className="record-name">{r.title}</td>
                        <td>{r.route}</td>
                        <td>
                          <span className={`ops-status ${r.status === '0' ? 'is-attention' : 'is-online'}`}>
                            {r.status === '0' ? 'In progress' : 'Completed'}
                          </span>
                        </td>
                        <td>{r.date}</td>
                        <td>{r.supervisor}</td>
                        <td>{[r.driver, r.binHandler_1, r.binHandler_2, r.binHandler_3].filter(Boolean).join(', ')}</td>
                        <td>
                          <Link className="btn btn-info btn-sm" to={`/work-reports/${r.id}?${q.toString()}`}>
                            View checklist <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
