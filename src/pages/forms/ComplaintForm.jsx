import { useMemo, useState } from 'react';
import { Check, ImagePlus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../../components/Logo';
import { addComplaint, getFormLocation } from '../../data/api';
import {
  fileToDataUrl,
  locationQuery,
  readLocationId,
  validateContact,
} from './formUtils';
import './Forms.css';

export default function ComplaintForm() {
  const { search } = useLocation();
  const [year] = useState(() => new Date().getFullYear());
  const locationId = useMemo(() => readLocationId(search), [search]);
  const location = locationId ? getFormLocation(locationId) : null;

  const [raisedBy, setRaisedBy] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => {
    setRaisedBy('');
    setMobileNumber('');
    setEmail('');
    setArea('');
    setDescription('');
    setPhoto(null);
    setErrors({});
    setDone(false);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const next = validateContact({ raisedBy, email, mobileNumber });
    if (!area) next.area = 'Please select an area.';
    if (!String(description || '').trim()) next.description = 'Please describe the issue.';
    if (!photo) next.photo = 'Please add a photo of the issue.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const photoUrl = await fileToDataUrl(photo);
      addComplaint({
        raisedBy,
        mobileNumber,
        email,
        locationId,
        area,
        description,
        photoUrl,
      });
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal-form-page">
      <div className="portal-form-shell">
        <div className="portal-form-brand">
          <Logo height={36} subtitle="Complaint form" />
        </div>

        <div className="portal-form-card">
          {done ? (
            <div className="portal-success">
              <div className="portal-success-icon" aria-hidden="true">
                <Check size={26} strokeWidth={2.5} />
              </div>
              <h2>Complaint submitted</h2>
              <p>Thanks for reporting this — our team will look into it shortly.</p>
              <button type="button" className="btn btn-primary" onClick={reset}>
                Submit another complaint
              </button>
              <Link to={`/forms${locationQuery(locationId)}`}>Back to portal</Link>
            </div>
          ) : (
            <>
              <header>
                <h1>Raise a complaint</h1>
                <p>Tell us what&apos;s wrong and add a photo — we&apos;ll route it to the right team.</p>
              </header>

              <form onSubmit={onSubmit} noValidate>
                <div className="portal-form-grid">
                  <div className="form-group">
                    <label htmlFor="complaint-name">Name <span className="portal-required">*</span></label>
                    <input
                      id="complaint-name"
                      className={`form-control${errors.raisedBy ? ' is-invalid' : ''}`}
                      placeholder="Your full name"
                      value={raisedBy}
                      onChange={(e) => setRaisedBy(e.target.value)}
                      aria-invalid={errors.raisedBy || undefined}
                    />
                    {errors.raisedBy && <p className="portal-field-error" role="alert">{errors.raisedBy}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="complaint-mobile">
                      Mobile number <span className="portal-optional">(optional)</span>
                    </label>
                    <input
                      id="complaint-mobile"
                      type="tel"
                      className={`form-control${errors.mobileNumber ? ' is-invalid' : ''}`}
                      placeholder="10-digit number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      aria-invalid={errors.mobileNumber || undefined}
                    />
                    {errors.mobileNumber && <p className="portal-field-error" role="alert">{errors.mobileNumber}</p>}
                  </div>

                  <div className="form-group span-2">
                    <label htmlFor="complaint-email">Email <span className="portal-required">*</span></label>
                    <input
                      id="complaint-email"
                      type="email"
                      className={`form-control${errors.email ? ' is-invalid' : ''}`}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={errors.email || undefined}
                    />
                    {errors.email && <p className="portal-field-error" role="alert">{errors.email}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="complaint-location">Location <span className="portal-required">*</span></label>
                    <select id="complaint-location" className="form-control" value={locationId || ''} disabled>
                      <option value={locationId || ''}>{location?.name || 'Unknown location'}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="complaint-area">Area <span className="portal-required">*</span></label>
                    <select
                      id="complaint-area"
                      className={`form-control${errors.area ? ' is-invalid' : ''}`}
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      aria-invalid={errors.area || undefined}
                    >
                      <option value="">Select area</option>
                      {(location?.areas || []).map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                    {errors.area && <p className="portal-field-error" role="alert">{errors.area}</p>}
                  </div>

                  <div className="form-group span-2">
                    <label htmlFor="complaint-description">Description <span className="portal-required">*</span></label>
                    <textarea
                      id="complaint-description"
                      className={`form-control${errors.description ? ' is-invalid' : ''}`}
                      placeholder="Describe the issue in detail…"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      aria-invalid={errors.description || undefined}
                    />
                    {errors.description && <p className="portal-field-error" role="alert">{errors.description}</p>}
                  </div>

                  <div className="form-group span-2">
                    <label htmlFor="complaint-photo">Photo <span className="portal-required">*</span></label>
                    {photo ? (
                      <div className="portal-upload-preview">
                        <img src={URL.createObjectURL(photo)} alt="Selected complaint photo preview" />
                        <div className="portal-upload-meta">
                          <strong>{photo.name}</strong>
                          <span>{Math.max(1, Math.round(photo.size / 1024))} KB</span>
                        </div>
                        <button type="button" className="btn" onClick={() => setPhoto(null)}>Remove</button>
                      </div>
                    ) : (
                      <label className="portal-upload">
                        <ImagePlus size={22} aria-hidden="true" />
                        <span>Choose photo</span>
                        <input
                          id="complaint-photo"
                          type="file"
                          accept="image/*"
                          onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                        />
                      </label>
                    )}
                    {errors.photo && <p className="portal-field-error" role="alert">{errors.photo}</p>}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary portal-submit" disabled={submitting}>
                  {submitting ? 'Uploading your complaint…' : 'Submit complaint'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      <footer className="portal-form-footer">© {year} Complaint and Feedback Portal</footer>
    </div>
  );
}
