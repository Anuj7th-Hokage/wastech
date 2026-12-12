import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getBin, getBinAlerts, todayStr } from '../../data/api';
import { to12Hour } from '../../utils/dates';
import StreamDot from '../../components/StreamDot';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function BinReport() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const bin = getBin(id);
  const binNo = params.get('bin_no') || bin?.bin_no || '';
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = (d = date) => {
    run(() => setRows(getBinAlerts(id, d || todayStr())));
  };

  useEffect(() => {
    load(todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div>
      <PageHeader
        title="Bin alerts"
        description={<span className="record-actions">{binNo} {bin?.stream && <><span aria-hidden="true">·</span><StreamDot stream={bin.stream} /></>}</span>}
        backTo="/bins"
        backLabel="Bin management"
      />
      <ReportFilters onApply={load} loading={loading}>
        <ReportDateField value={date} onChange={setDate} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Bin alert records">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Date</th>
                  <th>Alert time</th>
                  <th>Status</th>
                  <th>Completed at</th>
                  <th>Handled by</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="empty-cell">No alerts on this date.</td></tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>{r.date}</td>
                      <td>{to12Hour(r.time)}</td>
                      <td>
                        <span className={`ops-status ${r.complete_time ? 'is-online' : 'is-attention'}`}>
                          {r.complete_time ? 'Completed' : 'Open'}
                        </span>
                      </td>
                      <td>{r.complete_time ? to12Hour(r.complete_time) : '-'}</td>
                      <td>{r.complete_time ? (r.employee_name || '-') : '-'}</td>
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
