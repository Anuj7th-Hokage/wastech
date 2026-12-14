import { useEffect, useMemo, useState } from 'react';
import { getCollectionsReport, todayStr } from '../../data/api';
import { downloadXlsx } from '../../utils/download';
import { collectionSubtype, collectionType, typeLabel, WASTE_TYPE_ROWS } from '../../utils/wasteTypes';
import LoadingBlock from '../../components/LoadingBlock';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';
import SegregationFields from './SegregationFields';
import SegregationStream from './SegregationStream';
import { getSegregationColors } from './segregationColors';

const weightFormat = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const countFormat = new Intl.NumberFormat('en-IN');

function summarize(rows, typeFilter) {
  const groups = new Map();
  let weight = 0;
  let passed = 0;

  rows.forEach((row) => {
    const kg = Number(row.weight_kg) || 0;
    const type = collectionType(row);
    const subtype = collectionSubtype(row);
    const key = `${type}:${subtype}`;
    const group = groups.get(key) ?? { type, subtype, records: 0, total: 0, pass: 0, fail: 0 };
    group.records += 1;
    group.total += kg;
    if (row.result === 'Pass') {
      group.pass += 1;
      passed += 1;
    } else {
      group.fail += 1;
    }
    groups.set(key, group);
    weight += kg;
  });

  const listed = WASTE_TYPE_ROWS
    .filter((row) => typeFilter === 'All' || row.type === typeFilter)
    .map((row) => {
      const found = groups.get(`${row.type}:${row.subtype}`) ?? {
        type: row.type, subtype: row.subtype, records: 0, total: 0, pass: 0, fail: 0,
      };
      return { ...found, label: typeLabel(row.type, row.subtype), color: row.color };
    });

  return { weight, passed, groups: listed };
}

export default function ReportTab() {
  const [from, setFrom] = useState(todayStr);
  const [to, setTo] = useState(from);
  const [type, setType] = useState('All');
  const [route, setRoute] = useState('All');
  const [result, setResult] = useState({ from, to, type, rows: [] });
  const { loading, run } = useDelayedLoad();
  const { rows } = result;
  const { weight, passed, groups } = useMemo(() => summarize(rows, result.type), [rows, result.type]);
  const colors = getSegregationColors();

  const load = () => {
    run(() => setResult({
      from,
      to,
      type,
      rows: getCollectionsReport({ from, to, route, type }),
    }));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = () => {
    downloadXlsx(
      `SegregationReport_${result.from}_${result.to}.xlsx`,
      groups.map((group, index) => ({
        'Sr. No.': index + 1,
        Type: group.label,
        Records: group.records,
        'Total kg': group.total,
        Pass: group.pass,
        Fail: group.fail,
      }))
    );
  };

  return (
    <div>
      <ReportFilters onApply={load} onExcel={download} loading={loading}>
        <ReportDateField label="Start date" value={from} max={to} onChange={setFrom} />
        <ReportDateField label="End date" value={to} min={from} onChange={setTo} />
        <SegregationFields route={route} onRouteChange={setRoute} type={type} onTypeChange={setType} />
      </ReportFilters>
      {loading ? (
        <div className="card"><LoadingBlock /></div>
      ) : rows.length === 0 ? (
        <div className="card"><p className="empty-cell">No collections match these filters.</p></div>
      ) : (
        <div className="segregation-summary">
          <dl className="segregation-metrics" aria-label="Report totals">
            <div className="card">
              <dt>Total collected</dt>
              <dd>{weightFormat.format(weight)} <small>kg</small></dd>
            </div>
            <div className="card">
              <dt>Collection records</dt>
              <dd>{countFormat.format(rows.length)}</dd>
            </div>
            <div className="card">
              <dt>Passed checks</dt>
              <dd>{countFormat.format(passed)} <small>of {countFormat.format(rows.length)}</small></dd>
            </div>
          </dl>
          <section className="card" aria-labelledby="seg-weight-title">
            <header className="segregation-panel-heading"><h2 id="seg-weight-title">Weight by type</h2></header>
            <dl className="segregation-weights">
              {groups.map((group) => {
                const color = colors.get(group.label) ?? group.color ?? '#64748b';
                return (
                  <div key={group.label}>
                    <dt><SegregationStream stream={group.label} color={color} /></dt>
                    <dd>{weightFormat.format(group.total)} kg</dd>
                    <dd className="segregation-weight-track" aria-hidden="true">
                      <span style={{ width: `${weight ? 100 * group.total / weight : 0}%`, backgroundColor: color }} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
          <section className="card" aria-labelledby="seg-results-title">
            <header className="segregation-panel-heading"><h2 id="seg-results-title">Results by type</h2></header>
            <div className="table-wrap" tabIndex={0} role="region" aria-label="Segregation results by type">
              <table className="table segregation-summary-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Records</th>
                    <th>Weight (kg)</th>
                    <th>Passed</th>
                    <th>Failed</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => (
                    <tr key={group.label}>
                      <td><SegregationStream stream={group.label} color={colors.get(group.label)} /></td>
                      <td>{countFormat.format(group.records)}</td>
                      <td>{weightFormat.format(group.total)}</td>
                      <td>{countFormat.format(group.pass)}</td>
                      <td>{countFormat.format(group.fail)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
