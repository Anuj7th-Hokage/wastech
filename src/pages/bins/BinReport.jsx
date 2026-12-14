import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getBin, getBinAlerts, getCollectionsReport, todayStr } from '../../data/api';
import { to12Hour } from '../../utils/dates';
import { collectionSubtype, collectionType, DRY_SUBTYPES, WET_TYPE } from '../../utils/wasteTypes';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';
import './BinReport.css';

const weightFormat = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function BinReport() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const bin = getBin(id);
  const binNo = params.get('bin_no') || bin?.bin_no || '';
  const [date, setDate] = useState(todayStr());
  const [appliedDate, setAppliedDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();
  const collected = useMemo(() => {
    const totals = { wet: 0, dry: Object.fromEntries(DRY_SUBTYPES.map((name) => [name, 0])) };
    getCollectionsReport({ from: appliedDate, to: appliedDate })
      .filter((row) => row.bin_no === binNo)
      .forEach((row) => {
        const kg = Number(row.weight_kg) || 0;
        if (collectionType(row) === WET_TYPE) totals.wet += kg;
        else totals.dry[collectionSubtype(row)] += kg;
      });
    totals.dryTotal = DRY_SUBTYPES.reduce((sum, name) => sum + totals.dry[name], 0);
    return totals;
  }, [appliedDate, binNo]);

  const load = (d = date) => {
    const day = d || todayStr();
    run(() => {
      setRows(getBinAlerts(id, day));
      setAppliedDate(day);
    });
  };

  useEffect(() => {
    load(todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div>
      <PageHeader
        title="Bin alerts"
        description={[binNo, bin?.location].filter(Boolean).join(' · ')}
        backTo="/bins"
        backLabel="Bin management"
      />
      <section className="card bin-types" aria-labelledby="bin-types-title">
        <h2 id="bin-types-title">Collected waste</h2>
        <div className="bin-type-block">
          <div className="bin-type-head">
            <h3>Wet</h3>
            <strong>{weightFormat.format(collected.wet)} kg</strong>
          </div>
          <p>Wet Waste</p>
        </div>
        <div className="bin-type-block">
          <div className="bin-type-head">
            <h3>Dry</h3>
            <strong>{weightFormat.format(collected.dryTotal)} kg</strong>
          </div>
          <ul className="bin-subtype-list">
            {DRY_SUBTYPES.map((name) => (
              <li key={name}>
                <span>{name}</span>
                <span>{weightFormat.format(collected.dry[name])} kg</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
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
