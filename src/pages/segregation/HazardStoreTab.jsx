import { useState } from 'react';
import { getHazardStore, markHazardRemoved } from '../../data/api';
import { isAdmin } from '../../data/session';
import SuccessDialog from '../../components/SuccessDialog';

const statusClasses = {
  'In store': 'badge-store',
  Overdue: 'badge-overdue',
  Removed: 'badge-removed',
};

export default function HazardStoreTab() {
  const admin = isAdmin();
  const [showRemoved, setShowRemoved] = useState(false);
  const [success, setSuccess] = useState('');
  const rows = getHazardStore(showRemoved);

  return (
    <section className="card" aria-labelledby="hazard-storage-title">
      <header className="segregation-panel-heading">
        <h2 id="hazard-storage-title">Storage records</h2>
        <label className="segregation-checkbox">
          <input
            type="checkbox"
            checked={showRemoved}
            onChange={(event) => setShowRemoved(event.target.checked)}
          />
          Include removed items
        </label>
      </header>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Hazardous storage records">
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Container label</th>
              <th>Stored on</th>
              <th>Days in storage</th>
              <th>Days left</th>
              <th>Status</th>
              {admin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={admin ? 7 : 6} className="empty-cell">No hazardous items to show.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="record-name">{row.item}</td>
                <td>{row.container_label}</td>
                <td className="segregation-nowrap"><time dateTime={row.stored_on}>{row.stored_on}</time></td>
                <td>{row.days_in_store}</td>
                <td>{row.days_left}</td>
                <td><span className={`badge ${statusClasses[row.status]}`}>{row.status}</span></td>
                {admin && (
                  <td>
                    {row.status === 'Removed' ? '—' : (
                      <button
                        type="button"
                        className="btn btn-warning btn-sm"
                        aria-label={`Mark ${row.item} as removed`}
                        onClick={() => {
                          markHazardRemoved(row.id);
                          setSuccess('Item marked as removed');
                        }}
                      >
                        Mark removed
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SuccessDialog open={!!success} title={success} onClose={() => setSuccess('')} />
    </section>
  );
}
