import { Download, SlidersHorizontal } from 'lucide-react';
import { useId } from 'react';
import { todayStr } from '../utils/dates';

export function ReportDateField({ label = 'Date', value, onChange, min, max }) {
  const id = useId();

  return (
    <div className="form-group report-date-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="date"
        className="form-control"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value || todayStr())}
      />
    </div>
  );
}

export default function ReportFilters({ onApply, onExcel, onPdf, loading, children }) {
  return (
    <form
      className="toolbar report-filters"
      aria-label="Report filters"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <div className="report-filter-fields">
        {children}
        <button type="submit" className="ops-button ops-button-primary" disabled={loading}>
          <SlidersHorizontal size={15} aria-hidden="true" /> Apply filters
        </button>
      </div>
      {(onExcel || onPdf) && (
        <div className="report-export-actions">
          {onExcel && (
            <button type="button" className="ops-button" onClick={onExcel} disabled={loading}>
              <Download size={15} aria-hidden="true" /> Export Excel
            </button>
          )}
          {onPdf && (
            <button type="button" className="ops-button" onClick={onPdf} disabled={loading}>
              <Download size={15} aria-hidden="true" /> Export PDF
            </button>
          )}
        </div>
      )}
    </form>
  );
}
