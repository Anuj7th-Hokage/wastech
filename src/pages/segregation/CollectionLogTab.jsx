import { useEffect, useState } from 'react';
import { getCollections, todayStr } from '../../data/api';
import { to12Hour, calendarDateFromTs } from '../../utils/dates';
import { downloadXlsx } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';
import SegregationFields from './SegregationFields';
import SegregationStream from './SegregationStream';
import { getSegregationColors } from './segregationColors';

export default function CollectionLogTab() {
  const [date, setDate] = useState(todayStr);
  const [route, setRoute] = useState('All');
  const [category, setCategory] = useState('All');
  const [result, setResult] = useState({ date, rows: [] });
  const { loading, run } = useDelayedLoad();
  const { rows } = result;
  const colors = getSegregationColors();

  const load = () => {
    run(() => setResult({ date, rows: getCollections({ date, route, category }) }));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = () => {
    downloadXlsx(
      `Segregation_${result.date}.xlsx`,
      rows.map((r, i) => ({
        'Sr. No.': i + 1,
        Date: calendarDateFromTs(r.collected_at),
        Time: to12Hour(r.collected_at.split(' ')[1] || r.collected_at),
        Employee: r.employee_name,
        Route: r.route_name,
        'Bin No.': r.bin_no,
        Category: r.category,
        Stream: r.stream,
        'Weight (kg)': r.weight_kg,
        Result: r.result,
      }))
    );
  };

  return (
    <div>
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField value={date} onChange={setDate} />
        <SegregationFields route={route} onRouteChange={setRoute} category={category} onCategoryChange={setCategory} />
      </ReportFilters>
      <section className="card" aria-labelledby="seg-log-title">
        <header className="segregation-panel-heading">
          <h2 id="seg-log-title">Collection records</h2>
          {!loading && <span>{rows.length} {rows.length === 1 ? 'record' : 'records'}</span>}
        </header>
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Collection log table">
            <table className="table segregation-log-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Employee</th>
                  <th>Route</th>
                  <th>Bin number</th>
                  <th>Category</th>
                  <th>Stream</th>
                  <th>Weight (kg)</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className="empty-cell">No collection records match these filters.</td></tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td className="segregation-nowrap">{calendarDateFromTs(r.collected_at)}</td>
                      <td className="segregation-nowrap">{to12Hour(r.collected_at)}</td>
                      <td className="record-name">{r.employee_name}</td>
                      <td>{r.route_name}</td>
                      <td>{r.bin_no}</td>
                      <td>{r.category}</td>
                      <td>
                        <SegregationStream stream={r.stream} color={colors.get(r.stream)} />
                      </td>
                      <td>{r.weight_kg}</td>
                      <td>
                        <span className={`badge ${r.result === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
                          {r.result}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
