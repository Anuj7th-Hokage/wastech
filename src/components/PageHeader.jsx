import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, description, backTo, backLabel, children }) {
  return (
    <header className="ops-page-heading">
      <div>
        {backTo && (
          <Link className="ops-back-link" to={backTo}>
            <ArrowLeft size={15} aria-hidden="true" /> {backLabel}
          </Link>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="ops-page-actions">{children}</div>}
    </header>
  );
}
