import { useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import {
  getWork,
  getWorkLines,
  getCollectionsForWork,
  getBinByNo,
} from '../../data/api';
import StreamDot from '../../components/StreamDot';
import PageHeader from '../../components/PageHeader';
import { downloadXlsx, jsPDF, autoTable } from '../../utils/download';

function timeToMins(t) {
  if (!t) return null;
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + (m || 0);
}

export default function WorkRouteChecklist() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const work = getWork(id) || {};
  const title = params.get('title') || work.title || '';
  const routeName = params.get('route_name') || work.route || '';
  const date = params.get('date') || work.date || '';
  const supervisor = params.get('supervisor') || work.supervisor || '';
  const driver = params.get('driver') || work.driver || '';
  const bh1 = params.get('binHandler_1') || work.binHandler_1 || '';
  const bh2 = params.get('binHandler_2') || work.binHandler_2 || '';
  const bh3 = params.get('binHandler_3') || work.binHandler_3 || '';
  const attendant = [driver, bh1, bh2, bh3].filter(Boolean).join(', ');

  const lines = useMemo(() => getWorkLines(id), [id]);
  const collections = useMemo(() => getCollectionsForWork(id), [id]);

  const analysis = useMemo(() => {
    const total = lines.length || 1;
    let onTime = 0;
    let delayed = 0;
    let missed = 0;
    lines.forEach((l) => {
      if (!l.empty_time) {
        missed += 1;
        return;
      }
      const e = timeToMins(l.empty_time);
      const s = timeToMins(l.start_time);
      const en = timeToMins(l.end_time);
      if (e >= s && e <= en) onTime += 1;
      else if (e > en) delayed += 1;
      else onTime += 1;
    });
    return {
      onTime: Math.round((onTime / total) * 100),
      delayed: Math.round((delayed / total) * 100),
      missed: Math.round((missed / total) * 100),
    };
  }, [lines]);

  const segPass = collections.filter((c) => c.result === 'Pass').length;
  const segFail = collections.filter((c) => c.result === 'Fail').length;
  const segLine =
    collections.length === 0
      ? 'Segregation: No records'
      : `Segregation: ${segPass} pass, ${segFail} fail`;
  const performance = [
    { label: 'On time', value: analysis.onTime, tone: 'on-time' },
    { label: 'Delayed', value: analysis.delayed, tone: 'delayed' },
    { label: 'Missed', value: analysis.missed, tone: 'missed' },
  ];

  const tableRows = lines.map((l) => {
    const bin = getBinByNo(l.bin_no);
    return {
      ...l,
      stream: bin?.stream || '-',
      timing: `${l.start_time} to ${l.end_time}`,
      executed: l.empty_time || '-',
    };
  });

  const downloadExcel = () => {
    downloadXlsx(
      `WorkRoute_${id}.xlsx`,
      tableRows.map((r, i) => ({
        'Sr. No.': i + 1,
        Route: routeName,
        'Bin No.': r.bin_no,
        Stream: r.stream,
        Timing: r.timing,
        'Executed Timing': r.executed,
      }))
    );
  };

  const downloadPdf = () => {
    const doc = new jsPDF();
    doc.setDrawColor(60);
    doc.rect(14, 12, 182, 28);
    doc.setFontSize(12);
    doc.text('SUMMIT FACILITIES LIMITED', 105, 22, { align: 'center' });
    doc.text('ROUTE MAP & CHECKLIST REPORT', 105, 29, { align: 'center' });
    doc.setFontSize(10);
    doc.text('RAJIV GANDHI INTERNATIONAL AIRPORT - HYDERABAD', 105, 36, { align: 'center' });
    let y = 48;
    doc.text(`Route Name: ${routeName}    Date: ${date}`, 14, y);
    y += 8;
    doc.text(
      `Performance Analysis — On Time: ${analysis.onTime}% | Delayed: ${analysis.delayed}% | Missed: ${analysis.missed}%`,
      14,
      y
    );
    y += 8;
    doc.text(segLine, 14, y);
    y += 8;
    doc.text(`Title: ${title}`, 14, y);
    y += 6;
    doc.text(`Supervisor Name: ${supervisor}`, 14, y);
    y += 6;
    doc.text(`Attendant: ${attendant}`, 14, y);
    y += 6;
    autoTable(doc, {
      startY: y + 4,
      head: [['S.NO', 'ROUTE', 'BIN NO', 'STREAM', 'TIMING', 'EXECUTED TIMING']],
      body: tableRows.map((r, i) => [
        i + 1,
        routeName,
        r.bin_no,
        r.stream,
        r.timing,
        r.executed,
      ]),
    });
    doc.save('Work Route.pdf');
  };

  return (
    <div>
      <PageHeader title={title || 'Route checklist'} description={[routeName, date].filter(Boolean).join(' · ')} backTo="/work-reports" backLabel="Work reports">
        <button type="button" className="ops-button" onClick={downloadExcel}>
          <Download size={15} aria-hidden="true" /> Export Excel
        </button>
        <button type="button" className="ops-button" onClick={downloadPdf}>
          <Download size={15} aria-hidden="true" /> Export PDF
        </button>
      </PageHeader>
      <div className="checklist-summary">
        <section className="card" aria-labelledby="clearance-performance">
          <h2 id="clearance-performance">Clearance performance</h2>
          {lines.length > 0 ? (
            <dl className="checklist-rates">
              {performance.map(({ label, value, tone }) => (
                <div key={label} className={`checklist-rate checklist-rate-${tone}`}>
                  <dt>{label}</dt>
                  <dd>
                    <span>{value}%</span>
                    <span className="checklist-rate-track" aria-hidden="true"><i style={{ width: `${value}%` }} /></span>
                  </dd>
                </div>
              ))}
            </dl>
          ) : <p className="record-muted">No recorded stops for this run.</p>}
        </section>
        <section className="card" aria-labelledby="run-details">
          <h2 id="run-details">Run details</h2>
          <dl className="checklist-details">
            <div><dt>Supervisor</dt><dd>{supervisor || '—'}</dd></div>
            <div><dt>Collection team</dt><dd>{attendant || '—'}</dd></div>
            <div><dt>Segregation</dt><dd>{collections.length ? `${segPass} passed · ${segFail} failed` : 'No records'}</dd></div>
          </dl>
        </section>
      </div>
      <div className="card">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Route checklist records">
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Route</th>
                <th>Bin No.</th>
                <th>Stream</th>
                <th>Timing</th>
                <th>Executed Timing</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 ? (
                <tr><td colSpan={6} className="empty-cell">No checklist entries for this run.</td></tr>
              ) : (
                tableRows.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>{routeName}</td>
                    <td>{r.bin_no}</td>
                    <td><StreamDot stream={r.stream} /></td>
                    <td>{r.timing}</td>
                    <td>{r.executed}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
