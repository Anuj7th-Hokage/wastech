import { useId, useRef } from 'react';
import { Search, X } from 'lucide-react';
import './DirectoryFilters.css';

export function DirectorySelect({ label, value, onChange, children }) {
  const id = useId();

  return (
    <div className="form-group directory-filter-select">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="form-control" value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </div>
  );
}

export default function DirectoryFilters({ noun, placeholder, search, onSearch, shown, total, onReset, children }) {
  const searchId = useId();
  const searchInput = useRef(null);
  const isFiltered = Boolean(search.trim() || onReset);

  return (
    <div className="toolbar directory-filters" role="search" aria-label={`Search and filter ${noun}`}>
      <div className="form-group directory-search-field">
        <label htmlFor={searchId}>Search {noun}</label>
        <div className="directory-search-control">
          <Search className="directory-search-icon" size={16} aria-hidden="true" />
          <input
            className="form-control"
            id={searchId}
            ref={searchInput}
            type="search"
            placeholder={placeholder}
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
          {search && (
            <button
              className="directory-search-clear"
              type="button"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => {
                onSearch('');
                searchInput.current?.focus();
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {children}
      {onReset && (
        <button
          className="ops-button"
          type="button"
          onClick={() => {
            onReset();
            searchInput.current?.focus();
          }}
        >
          Clear filters
        </button>
      )}
      <p className="directory-filter-count" role="status">
        {isFiltered ? `Showing ${shown} of ${total} ${noun}` : null}
      </p>
    </div>
  );
}
