import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getAttendanceForShift, todayStr } from '../../data/api';
import { shiftMeta } from '../../utils/dates';
import { downloadXlsx, jsPDF, autoTable } from '../../utils/download';
import LoadingBlock from '../../components/LoadingBlock';
import PageHeader from '../../components/PageHeader';
import ReportFilters, { ReportDateField } from '../../components/ReportFilters';
import { useDelayedLoad } from '../../utils/useDelayedLoad';

export default function ShiftAttendance() {
  const { shiftKey } = useParams();
  const meta = shiftMeta(shiftKey);
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const { loading, run } = useDelayedLoad();

  const load = (d = date) => {
    run(() => setRows(getAttendanceForShift(meta.name, d || todayStr())));
  };

  useEffect(() => {
    load(todayStr());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shiftKey]);

  const downloadExcel = () => {
    downloadXlsx(
      `${meta.name}_Attendance_${date}.xlsx`,
      rows.map((r, i) => ({
        'Sr. No.': i + 1,
        'Employee Name': r.employee_name,
        Designation: r.designation,
        Date: r.date,
        'In Time': r.time_in,
        'Out Time': r.time_out,
      }))
    );
  };

  const downloadPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text('SUMMIT FACILITIES LIMITED', 105, 18, { align: 'center' });
    doc.setFontSize(12);
    doc.text('ATTENDANCE REPORT', 105, 26, { align: 'center' });
    doc.text('RAJIV GANDHI INTERNATIONAL AIRPORT - HYDERABAD', 105, 34, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`${meta.name}  |  ${date}`, 105, 42, { align: 'center' });
    autoTable(doc, {
      startY: 48,
      head: [['S.No', 'Name', 'Designation', 'In Time', 'Out Time', 'Remarks']],
      body: rows.map((r, i) => [
        i + 1,
        r.employee_name,
        r.designation,
        r.time_in,
        r.time_out,
        '',
      ]),
    });
    doc.save(`Shift - ${meta.pdfNum} - Attendance.pdf`);
  };

  return (
    <div>
      <PageHeader title={`${meta.name} attendance`} description={meta.timing} backTo="/shifts" backLabel="Shifts" />
      <ReportFilters onApply={load} onExcel={downloadExcel} onPdf={downloadPdf} loading={loading}>
        <ReportDateField value={date} onChange={setDate} />
      </ReportFilters>
      <div className="card">
        {loading ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Shift attendance records">
            <table className="table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Employee Name</th>
                  <th>Designation</th>
                  <th>Date</th>
                  <th>In Time</th>
                  <th>Out Time</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="empty-cell">No check-ins for this shift on the selected date.</td></tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td className="record-name">{r.employee_name}</td>
                      <td>{r.designation}</td>
                      <td>{r.date}</td>
                      <td>{r.time_in}</td>
                      <td>{r.time_out}</td>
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
