import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, LogOut } from 'lucide-react';
import { clearSession, isAdmin } from '../data/session';
import Logo from './Logo';

const pageTitles = {
  dashboard: 'Dashboard',
  bins: 'Bin management',
  vehicles: 'Vehicle reports',
  employees: 'Employees',
  routes: 'Routes',
  shifts: 'Shifts',
  attendance: 'Shift attendance',
  segregation: 'Segregation',
  'work-reports': 'Work reports',
  inspections: 'Inspections',
  'complaint-feedback': 'Complaint & feedback',
};

export default function TopBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const title = pathname === '/vehicles/track' ? 'Vehicle tracking' : pageTitles[pathname.split('/')[1]];
  const admin = isAdmin();
  const role = admin ? 'Administrator' : 'GMR Client';

  const logout = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <header className="workspace-topbar">
      <Link className="workspace-topbar-brand" to="/dashboard" aria-label="SG-Wastech dashboard">
        <Logo height={32} />
      </Link>
      <nav className="workspace-breadcrumb" aria-label="Breadcrumb">
        <span>Operations</span>
        {title && <><ChevronRight size={13} aria-hidden="true" /><strong>{title}</strong></>}
      </nav>
      <details
        className="workspace-account"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary').focus();
          }
        }}
      >
        <summary aria-label={`${role} account menu`}>
          <span className="workspace-avatar" aria-hidden="true">{admin ? 'AD' : 'GM'}</span>
          <span className="workspace-account-role">{role}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </summary>
        <div className="workspace-account-menu">
          <button type="button" onClick={logout}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      </details>
    </header>
  );
}
