import { NavLink, Outlet } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import './Segregation.css';

const tabs = [
  { to: '/segregation', end: true, label: 'Waste streams' },
  { to: '/segregation/log', label: 'Collection log' },
  { to: '/segregation/hazard', label: 'Hazardous storage' },
  { to: '/segregation/report', label: 'Summary report' },
];

export default function SegregationLayout() {
  return (
    <div className="segregation-page">
      <PageHeader title="Waste segregation" description="Manage waste streams, review collections, and track hazardous storage." />
      <nav className="tabs segregation-tabs" aria-label="Waste segregation views">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) => `tab-link${isActive ? ' active' : ''}`}
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
