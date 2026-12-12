import { useEffect, useState } from 'react';
import {
  getInspectionsByDate,
  getEmployeeName,
  getBin,
  todayStr,
} from '../../data/api';
import StreamDot from '../../components/StreamDot';
import { downloadXlsx } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function InspectionReports() {
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = (d = date) => {
    run(() => setRows(getInspectionsByDate(d || todayStr())));
  };

  useEffect(() => {
    load(todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = () => {
    downloadXlsx(
      `Inspections_${date}.xlsx`,
      rows.map((r, i) => {
        const bin = r.bin_id ? getBin(r.bin_id) : null;
        return {
          'Sr. No.': i + 1,
          Team: `${r.driver_name}, ${getEmployeeName(r.binHandler1_id)}, ${getEmployeeName(r.binHandler2_id)}, ${getEmployeeName(r.binHandler3_id)}`,
          Supervisor: r.supervisor,
          Title: r.title,
          Date: r.inspection_date,
          'Inspection Time': r.inspection_time,
          'Complete Time': r.complete_time || '-',
          Status: r.status === '0' ? 'Pending' : 'Completed',
          Stream: bin?.stream || '-',
          'Complaint Image': r.attachment || '',
          'Before Image': r.proof_image_before || '',
          'After Image': r.proof_image_complete || '',
        };
      })
    );
  };

  return (
    <div>
      <PageHeader title="Inspection reports" description="Waste collection inspections and photo records" />
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField value={date} onChange={setDate} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Inspection records">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Inspection</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Inspection Time</th>
                  <th>Completed at</th>
                  <th>Stream</th>
                  <th>Supervisor</th>
                  <th>Team</th>
                  <th>Photos</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={10} className="empty-cell">No inspections on this date.</td></tr>
                ) : (
                  rows.map((r, i) => {
                    const bin = r.bin_id ? getBin(r.bin_id) : null;
                    return (
                      <tr key={r.id}>
                        <td>{i + 1}</td>
                        <td className="record-name">{r.title}</td>
                        <td>
                          <span className={`ops-status ${r.status === '0' ? 'is-attention' : 'is-online'}`}>
                            {r.status === '0' ? 'Pending' : 'Completed'}
                          </span>
                        </td>
                        <td>{r.inspection_date}</td>
                        <td>{r.inspection_time}</td>
                        <td>{r.complete_time || '-'}</td>
                        <td>{bin ? <StreamDot stream={bin.stream} /> : '-'}</td>
                        <td>{r.supervisor}</td>
                        <td>
                          {`${r.driver_name}, ${getEmployeeName(r.binHandler1_id)}, ${getEmployeeName(r.binHandler2_id)}, ${getEmployeeName(r.binHandler3_id)}`}
                        </td>
                        <td>
                          <div className="inspection-photos">
                            {r.attachment ? (
                              <a href={r.attachment} target="_blank" rel="noreferrer">Complaint</a>
                            ) : null}
                            {r.proof_image_before ? (
                              <a href={r.proof_image_before} target="_blank" rel="noreferrer">Before</a>
                            ) : null}
                            {r.proof_image_complete ? (
                              <a href={r.proof_image_complete} target="_blank" rel="noreferrer">After</a>
                            ) : null}
                            {!r.attachment && !r.proof_image_before && !r.proof_image_complete && '—'}
                          </div>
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
