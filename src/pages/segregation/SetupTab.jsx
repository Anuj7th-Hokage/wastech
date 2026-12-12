import { useState } from 'react';
import { getSegStreams, toggleSegStream } from '../../data/api';
import { isAdmin } from '../../data/session';
import SuccessDialog from '../../components/SuccessDialog';

const colorNames = {
  '#10b981': 'Green',
  '#3b82f6': 'Blue',
  '#ef4444': 'Red',
  '#eab308': 'Yellow',
  '#f97316': 'Orange',
  '#8b5cf6': 'Purple',
  '#64748b': 'Gray',
};

function StreamColor({ value }) {
  const color = value?.trim().toLowerCase();
  const label = colorNames[color] ?? (color ? 'Custom color' : 'Unassigned');

  return (
    <span className="segregation-color" title={color || undefined}>
      {color && <span className="stream-dot" style={{ backgroundColor: color }} aria-hidden="true" />}
      {label}
    </span>
  );
}

export default function SetupTab() {
  const admin = isAdmin();
  const [rows, setRows] = useState(() => getSegStreams());
  const [success, setSuccess] = useState('');

  const onToggle = (row, checked) => {
    if (!admin) return;
    toggleSegStream(row.id, checked);
    setRows(getSegStreams());
    setSuccess(`${row.stream} ${checked ? 'enabled' : 'disabled'}`);
  };

  return (
    <section className="card segregation-configuration" aria-labelledby="seg-streams-title">
      <header className="segregation-panel-heading">
        <h2 id="seg-streams-title">Stream configuration</h2>
        <span>{rows.filter((row) => row.is_active === 1).length} of {rows.length} active</span>
      </header>
      <div className="table-wrap segregation-configuration-wrap" tabIndex={0} role="region" aria-label="Waste stream settings">
        <table className="table segregation-configuration-table" role="table" aria-labelledby="seg-streams-title">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Stream</th>
              <th scope="col" role="columnheader">Category</th>
              <th scope="col" role="columnheader">Color</th>
              <th scope="col" role="columnheader">Examples</th>
              <th scope="col" role="columnheader">Sorting rule</th>
              <th scope="col" role="columnheader">Status</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((r) => (
              <tr key={r.id} role="row">
                <th scope="row" role="rowheader" className="segregation-config-stream">{r.stream}</th>
                <td role="cell" className="segregation-config-category">{r.category}</td>
                <td role="cell" className="segregation-config-color">
                  <span className="segregation-config-label" aria-hidden="true">Color</span>
                  <StreamColor value={r.color} />
                </td>
                <td role="cell" className="segregation-config-examples">
                  <span className="segregation-config-label" aria-hidden="true">Examples</span>
                  {r.examples}
                </td>
                <td role="cell" className="segregation-config-rule">
                  <span className="segregation-config-label" aria-hidden="true">Sorting rule</span>
                  {r.rule}
                </td>
                <td role="cell" className="segregation-config-status">
                  {admin ? (
                    <label className="switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label={`${r.stream} active`}
                        checked={r.is_active === 1}
                        onChange={(event) => onToggle(r, event.target.checked)}
                      />
                      <span className="slider" aria-hidden="true" />
                    </label>
                  ) : (
                    <span className={`badge ${r.is_active === 1 ? 'badge-on' : 'badge-offline'}`}>
                      {r.is_active === 1 ? 'Active' : 'Inactive'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SuccessDialog
        open={!!success}
        title={success}
        onClose={() => setSuccess('')}
      />
    </section>
  );
}
