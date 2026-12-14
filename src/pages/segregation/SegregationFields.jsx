import { useId } from 'react';
import { getRoutes } from '../../data/api';
import { DRY_TYPE, WET_TYPE } from '../../utils/wasteTypes';

export default function SegregationFields({ route, onRouteChange, type, onTypeChange }) {
  const routeId = useId();
  const typeId = useId();

  return (
    <>
      <div className="form-group segregation-filter-select">
        <label htmlFor={routeId}>Route</label>
        <select id={routeId} className="form-control" value={route} onChange={(event) => onRouteChange(event.target.value)}>
          <option value="All">All routes</option>
          {getRoutes().map((item) => <option key={item.id} value={item.route_name}>{item.route_name}</option>)}
        </select>
      </div>
      <div className="form-group segregation-filter-select">
        <label htmlFor={typeId}>Type</label>
        <select id={typeId} className="form-control" value={type} onChange={(event) => onTypeChange(event.target.value)}>
          <option value="All">All types</option>
          <option value={WET_TYPE}>Wet</option>
          <option value={DRY_TYPE}>Dry</option>
        </select>
      </div>
    </>
  );
}
