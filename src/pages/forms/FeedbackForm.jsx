import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../../components/Logo';
import { addFeedbackEntry, FEEDBACK_QUESTIONS, getFormLocation } from '../../data/api';
import MoodIcon from './MoodIcon';
import {
  locationQuery,
  readLocationId,
  validateContact,
} from './formUtils';
import './Forms.css';

const MOODS = ['Unhappy', 'Neutral', 'Happy'];

export default function FeedbackForm() {
  const { search } = useLocation();
  const [year] = useState(() => new Date().getFullYear());
  const locationId = useMemo(() => readLocationId(search), [search]);
  const location = locationId ? getFormLocation(locationId) : null;

  const [raisedBy, setRaisedBy] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState('');
  const [answers, setAnswers] = useState({});
  const [suggestions, setSuggestions] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const answered = FEEDBACK_QUESTIONS.filter((q) => answers[q.key]).length;
  const progress = Math.round((answered / FEEDBACK_QUESTIONS.length) * 100);

  const reset = () => {
    setRaisedBy('');
    setMobileNumber('');
    setEmail('');
    setArea('');
    setAnswers({});
    setSuggestions('');
    setDescription('');
    setErrors({});
    setDone(false);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const next = validateContact({ raisedBy, email, mobileNumber, mobileRequired: true });
    if (!area) next.area = 'Please select an area.';
    FEEDBACK_QUESTIONS.forEach((q) => {
      if (!answers[q.key]) next[q.key] = 'Please choose a rating.';
    });
    if (!String(suggestions || '').trim()) next.suggestions = 'Please share a suggestion.';
    if (!String(description || '').trim()) next.description = 'Please describe your feedback.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      addFeedbackEntry({
        raisedBy,
        mobileNumber,
        email,
        locationId,
        area,
        answers,
        suggestions,
        description,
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
          <Logo height={36} subtitle="Feedback form" />
        </div>

        <div className="portal-form-card">
          {done ? (
            <div className="portal-success">
              <div className="portal-success-icon" aria-hidden="true">
                <Check size={26} strokeWidth={2.5} />
              </div>
              <h2>Feedback submitted</h2>
              <p>Thanks for taking the time — your response has been shared with the facility team.</p>
              <button type="button" className="btn btn-primary" onClick={reset}>
                Submit another response
              </button>
              <Link to={`/forms${locationQuery(locationId)}`}>Back to portal</Link>
            </div>
          ) : (
            <>
              <header>
                <h1>Share your feedback</h1>
                <p>Takes about two minutes. Your answers help the facility team improve.</p>
              </header>

              <div className="portal-progress" aria-live="polite">
                <span>{answered} of {FEEDBACK_QUESTIONS.length} answered</span>
                <div className="portal-progress-track" aria-hidden="true">
                  <div className="portal-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <span>{progress}%</span>
              </div>

              <form onSubmit={onSubmit} noValidate>
                <div className="portal-form-grid">
                  <div className="form-group span-2">
                    <label htmlFor="feedback-name">Name <span className="portal-required">*</span></label>
                    <input
                      id="feedback-name"
                      className={`form-control${errors.raisedBy ? ' is-invalid' : ''}`}
                      placeholder="Your full name"
                      value={raisedBy}
                      onChange={(e) => setRaisedBy(e.target.value)}
                    />
                    {errors.raisedBy && <p className="portal-field-error" role="alert">{errors.raisedBy}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="feedback-mobile">Mobile number <span className="portal-required">*</span></label>
                    <input
                      id="feedback-mobile"
                      type="tel"
                      className={`form-control${errors.mobileNumber ? ' is-invalid' : ''}`}
                      placeholder="10-digit number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                    />
                    {errors.mobileNumber && <p className="portal-field-error" role="alert">{errors.mobileNumber}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="feedback-email">Email <span className="portal-required">*</span></label>
                    <input
                      id="feedback-email"
                      type="email"
                      className={`form-control${errors.email ? ' is-invalid' : ''}`}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    {errors.email && <p className="portal-field-error" role="alert">{errors.email}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="feedback-location">Location <span className="portal-required">*</span></label>
                    <select id="feedback-location" className="form-control" value={locationId || ''} disabled>
                      <option value={locationId || ''}>{location?.name || 'Detecting location…'}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="feedback-area">Area <span className="portal-required">*</span></label>
                    <select
                      id="feedback-area"
                      className={`form-control${errors.area ? ' is-invalid' : ''}`}
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                    >
                      <option value="">Select area</option>
                      {(location?.areas || []).map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                    {errors.area && <p className="portal-field-error" role="alert">{errors.area}</p>}
                  </div>
                </div>

                {FEEDBACK_QUESTIONS.map((question, index) => (
                  <div className="portal-question" key={question.key}>
                    <div className="portal-question-label">Question {index + 1}</div>
                    <p>{question.label}</p>
                    <div className="portal-mood-row" role="group" aria-label={question.label}>
                      {MOODS.map((mood) => (
                        <button
                          key={mood}
                          type="button"
                          className={`portal-mood-btn${answers[question.key] === mood ? ' is-active' : ''}`}
                          onClick={() => setAnswers((prev) => ({ ...prev, [question.key]: mood }))}
                        >
                          <MoodIcon mood={mood} />
                          {mood}
                        </button>
                      ))}
                    </div>
                    {errors[question.key] && <p className="portal-field-error" role="alert">{errors[question.key]}</p>}
                  </div>
                ))}

                <div className="form-group">
                  <label htmlFor="feedback-suggestions">
                    Do you have any suggestions for improving housekeeping services? <span className="portal-required">*</span>
                  </label>
                  <textarea
                    id="feedback-suggestions"
                    className={`form-control${errors.suggestions ? ' is-invalid' : ''}`}
                    placeholder="Tell us what could be better…"
                    value={suggestions}
                    onChange={(e) => setSuggestions(e.target.value)}
                  />
                  {errors.suggestions && <p className="portal-field-error" role="alert">{errors.suggestions}</p>}
                </div>

                <div className="form-group">
                  <label htmlFor="feedback-description">Description <span className="portal-required">*</span></label>
                  <textarea
                    id="feedback-description"
                    className={`form-control${errors.description ? ' is-invalid' : ''}`}
                    placeholder="Describe your feedback in detail…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  {errors.description && <p className="portal-field-error" role="alert">{errors.description}</p>}
                </div>

                <button type="submit" className="btn btn-primary portal-submit" disabled={submitting}>
                  {submitting ? 'Submitting feedback…' : 'Submit feedback'}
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
