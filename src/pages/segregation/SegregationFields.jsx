import { useId } from 'react';
import { getRoutes, getSegCategories } from '../../data/api';

export default function SegregationFields({ route, onRouteChange, category, onCategoryChange }) {
  const routeId = useId();
  const categoryId = useId();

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
        <label htmlFor={categoryId}>Category</label>
        <select id={categoryId} className="form-control" value={category} onChange={(event) => onCategoryChange(event.target.value)}>
          <option value="All">All categories</option>
          {getSegCategories().map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
    </>
  );
}
