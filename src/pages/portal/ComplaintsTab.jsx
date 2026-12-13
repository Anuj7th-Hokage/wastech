import { useEffect, useState } from 'react';
import { getComplaints, markComplaintCompleted } from '../../data/api';
import LoadingBlock from '../../components/LoadingBlock';
import { useDelayedLoad } from '../../utils/useDelayedLoad';
import FormLinkBar from './FormLinkBar';
import StatusTag from './StatusTag';

export default function ComplaintsTab() {
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = () => {
    run(() => setRows(getComplaints()));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const complete = (id) => {
    markComplaintCompleted(id);
    load();
  };

  return (
    <div>
      <FormLinkBar kind="complaint" />
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Complaint submissions">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Raised by</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Area</th>
                  <th>Contact</th>
                  <th>Submitted</th>
                  <th>Details</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className="empty-cell">No complaints yet.</td></tr>
                ) : (
                  rows.map((row, index) => (
                    <tr key={row.id}>
                      <td>{index + 1}</td>
                      <td className="record-name">{row.raisedBy}</td>
                      <td><StatusTag status={row.status} /></td>
                      <td>{row.locationName}</td>
                      <td>{row.area}</td>
                      <td>
                        <div>{row.email}</div>
                        <div className="portal-detail">{row.mobileNumber || '—'}</div>
                      </td>
                      <td>{row.createdAt}</td>
                      <td>
                        <div className="portal-detail">{row.description}</div>
                        {row.photoUrl ? (
                          <a className="portal-photo-link" href={row.photoUrl} target="_blank" rel="noreferrer">
                            View photo
                          </a>
                        ) : null}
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
