import { NavLink, Outlet } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import './Portal.css';

const tabs = [
  { to: '/complaint-feedback', end: true, label: 'Complaints' },
  { to: '/complaint-feedback/feedback', label: 'Feedback' },
];

export default function ComplaintFeedbackLayout() {
  return (
    <div>
      <PageHeader
        title="Complaint & feedback"
        description="Review submissions from the public portal. Forms stay on their own link — not on the dashboard."
      />
      <nav className="tabs" aria-label="Complaint and feedback views">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) => `tab-link${isActive ? ' active' : ''}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
