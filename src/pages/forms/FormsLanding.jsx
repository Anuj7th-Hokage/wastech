import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../../components/Logo';
import { getFormLocation } from '../../data/api';
import { locationQuery, readLocationId } from './formUtils';
import './Forms.css';

export default function FormsLanding() {
  const { search } = useLocation();
  const [year] = useState(() => new Date().getFullYear());
  const locationId = useMemo(() => readLocationId(search), [search]);
  const location = locationId ? getFormLocation(locationId) : null;
  const query = locationQuery(locationId);

  return (
    <div className="portal-form-page">
      <div className="portal-form-shell">
        <div className="portal-form-brand">
          <Logo height={42} subtitle="Complaint and feedback" />
          <h1>SG-Wastech Portal</h1>
          <span className="portal-location-chip">
            {location ? location.name : 'Loading location…'}
          </span>
        </div>

        <div className="portal-form-card">
          <header>
            <h2>How can we help?</h2>
            <p>Raise a complaint or share feedback for this site. Your response goes to the operations team.</p>
          </header>
          <div className="portal-choice-stack">
            <Link className="portal-choice-btn" to={`/forms/complaint${query}`}>
              Complaint
            </Link>
            <Link className="portal-choice-btn" to={`/forms/feedback${query}`}>
              Feedback
            </Link>
          </div>
        </div>
      </div>
      <footer className="portal-form-footer">© {year} Complaint and Feedback Portal</footer>
    </div>
  );
}
