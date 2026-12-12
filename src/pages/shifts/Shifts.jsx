import { ArrowRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { getTodayAttendanceByShift } from '../../data/api';
import { shiftMeta } from '../../utils/dates';

const shiftKeys = ['shift1', 'shift2', 'shift3'];
const countFormat = new Intl.NumberFormat('en-IN');

export default function Shifts() {
  const { chart } = getTodayAttendanceByShift();

  return (
    <div>
      <PageHeader title="Shifts" description="Daily schedules and attendance reports" />
      <div className="shift-schedule">
        {shiftKeys.map((key) => {
          const { name, timing } = shiftMeta(key);
          const count = Object.values(chart[name]).reduce((sum, value) => sum + value, 0);
          return (
            <section key={key} className="ops-panel shift-card">
              <span className="shift-card-icon"><Clock3 size={18} aria-hidden="true" /></span>
              <div>
                <h2>{name}</h2>
                <p>{timing}</p>
              </div>
              <p className="shift-card-count"><strong>{countFormat.format(count)}</strong> {count === 1 ? 'check-in' : 'check-ins'} today</p>
              <Link className="ops-back-link" to={`/attendance/shift/${key}`} aria-label={`View ${name} attendance`}>
                View attendance <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>
          );
        })}
      </div>
    </div>
  );
}
