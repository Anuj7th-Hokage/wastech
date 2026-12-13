import { useEffect, useState } from 'react';
import { FEEDBACK_QUESTIONS, getFeedbackEntries, markFeedbackCompleted } from '../../data/api';
import LoadingBlock from '../../components/LoadingBlock';
import { useDelayedLoad } from '../../utils/useDelayedLoad';
import FormLinkBar from './FormLinkBar';
import StatusTag from './StatusTag';

export default function FeedbackTab() {
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = () => {
    run(() => setRows(getFeedbackEntries()));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const complete = (id) => {
    markFeedbackCompleted(id);
    load();
  };

  return (
    <div>
      <FormLinkBar kind="feedback" />
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Feedback submissions">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Raised by</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Area</th>
                  <th>Ratings</th>
                  <th>Submitted</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className="empty-cell">No feedback yet.</td></tr>
                ) : (
                  rows.map((row, index) => (
                    <tr key={row.id}>
                      <td>{index + 1}</td>
                      <td className="record-name">{row.raisedBy}</td>
                      <td><StatusTag status={row.status} /></td>
                      <td>{row.locationName}</td>
                      <td>{row.area}</td>
                      <td>
                        <div className="portal-answers">
                          {FEEDBACK_QUESTIONS.map((question, qIndex) => (
                            <span className="portal-answer-chip" key={question.key}>
                              <strong>Q{qIndex + 1}</strong>
                              {row.answers?.[question.key] || '—'}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>{row.createdAt}</td>
                      <td>
                        <div className="portal-detail"><strong>Suggestion:</strong> {row.suggestions}</div>
                        <div className="portal-detail"><strong>Description:</strong> {row.description}</div>
                        <div className="portal-detail">{row.email} · {row.mobileNumber}</div>
                      </td>
                      <td>
                        {row.status === '0' ? (
                          <button type="button" className="btn btn-success" onClick={() => complete(row.id)}>
                            Mark completed
                          </button>
                        ) : (
                          <span className="portal-detail">Done {row.completedAt || ''}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
