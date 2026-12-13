import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  MessageSquareWarning,
  Trash2,
  Truck,
  Users,
  Route,
  Clock,
  Recycle,
} from 'lucide-react';
import { isAdmin } from '../data/session';
import Logo from './Logo';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/vehicles', label: 'Vehicle reports', icon: Truck },
  { to: '/bins', label: 'Bin management', icon: Trash2, adminOnly: true },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/routes', label: 'Routes', icon: Route },
  { to: '/shifts', label: 'Shifts', icon: Clock },
  { to: '/segregation', label: 'Segregation', icon: Recycle },
];

const reports = [
  { to: '/work-reports', label: 'Work reports', icon: FileText },
  { to: '/inspections', label: 'Inspections', icon: ClipboardCheck },
  { to: '/complaint-feedback', label: 'Complaint & feedback', icon: MessageSquareWarning },
];

export default function Sidebar() {
  const admin = isAdmin();
  const { pathname } = useLocation();
  const section = pathname.split('/')[1].toLowerCase();
  const activePath = section === 'attendance' ? '/shifts' : `/${section}`;
  const navigation = useRef(null);

  useLayoutEffect(() => {
    const nav = navigation.current;

    function revealCurrentLink() {
      const current = nav.querySelector('[aria-current]');
      if (!current || nav.scrollWidth <= nav.clientWidth) return;
      const viewport = nav.getBoundingClientRect();
      const link = current.getBoundingClientRect();
      const inset = 10;
      if (link.left < viewport.left + inset) {
        nav.scrollLeft += link.left - viewport.left - inset;
      } else if (link.right > viewport.right - inset) {
        nav.scrollLeft += link.right - viewport.right + inset;
      }
    }

    revealCurrentLink();
    const observer = new ResizeObserver(revealCurrentLink);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <aside className="workspace-sidebar">
      <div className="workspace-sidebar-brand">
        <Link to="/dashboard" aria-label="SG-Wastech dashboard">
          <Logo height={39} subtitle="Airport operations" />
        </Link>
      </div>
      <nav className="workspace-nav" ref={navigation} aria-label="Workspace">
        <div className="workspace-nav-group">
          <div className="workspace-nav-label">Workspace</div>
          <SidebarLinks items={links.filter((item) => !item.adminOnly || admin)} activePath={activePath} />
        </div>
        <div className="workspace-nav-group">
          <div className="workspace-nav-label">Reports</div>
          <SidebarLinks items={reports} activePath={activePath} />
        </div>
      </nav>
    </aside>
  );
}

function SidebarLinks({ items, activePath }) {
  return items.map(({ to, label, icon: Icon }) => (
    <Link
      key={to}
      to={to}
      className="workspace-nav-link"
      aria-current={to === activePath ? 'page' : undefined}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  ));
}
