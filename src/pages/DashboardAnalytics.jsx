import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ArrowUpRight, Download, FileSpreadsheet, Recycle, Route } from 'lucide-react';
import { todayStr } from '../data/api';
import { shiftKeyFromName } from '../utils/dates';
import { ATTENDANCE_CHART_ROLES } from '../utils/streams';
import { recentMonths, WASTE_SERIES, wasteBuckets } from '../utils/wasteSeries';
import { WastePeriodControls } from './CollectionChart';
import './CollectionChart.css';
import './DashboardAnalytics.css';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip);

const SHIFTS = ['Shift 1', 'Shift 2', 'Shift 3'];
const ROLE_COLORS = ['#059669', '#34d399', '#047857', '#bf8638', '#0f766e', '#b95756', '#86efac', '#4d7c67'];
const ROLES = ATTENDANCE_CHART_ROLES.map((role, index) => ({ ...role, color: ROLE_COLORS[index] || '#4d7c67' }));
const CHART_FONT = { family: 'Plus Jakarta Sans, system-ui, sans-serif', size: 11, weight: 500 };
const NUMBER = new Intl.NumberFormat('en-IN');
const WEIGHT = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MONTHS = Array.from({ length: 12 }, (_, index) => {
  const month = new Date(2020, index, 1);
  return {
    value: String(index + 1).padStart(2, '0'),
    label: month.toLocaleDateString('en-IN', { month: 'long' }),
  };
});

const tooltip = {
  backgroundColor: '#064e3b',
  bodyFont: CHART_FONT,
  titleFont: { ...CHART_FONT, weight: 700 },
  padding: 10,
  boxPadding: 4,
  bodySpacing: 5,
  cornerRadius: 8,
};

const attendanceChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: {
      stacked: true,
      grid: { display: false },
      border: { color: '#d1eadf' },
      ticks: { color: '#3f6b58', font: CHART_FONT },
    },
    y: {
      stacked: true,
      beginAtZero: true,
      suggestedMax: 4,
      border: { display: false, dash: [4, 4] },
      grid: { color: '#d1eadf', drawTicks: false },
      ticks: { color: '#3f6b58', font: CHART_FONT, precision: 0, maxTicksLimit: 5, padding: 8 },
    },
  },
  plugins: { legend: { display: false }, tooltip: { ...tooltip, filter: (item) => item.raw > 0 } },
};

export function AttendancePanel({ attendance }) {
  const [roleFilter, setRoleFilter] = useState('');
  const visibleRoles = roleFilter ? ROLES.filter((role) => role.key === roleFilter) : ROLES;
  const counts = SHIFTS.map((shift) =>
    visibleRoles.reduce((total, role) => total + (attendance.chart[shift][role.key] || 0), 0),
  );
  const total = counts.reduce((sum, count) => sum + count, 0);
  const activeRole = ROLES.find((role) => role.key === roleFilter);
  const chartData = {
    labels: SHIFTS,
    datasets: visibleRoles.map((role) => ({
      label: role.label,
      backgroundColor: role.color,
      hoverBackgroundColor: role.color,
      borderRadius: 4,
      borderSkipped: false,
      maxBarThickness: 62,
      data: SHIFTS.map((shift) => attendance.chart[shift][role.key] || 0),
    })),
  };
  const summary = counts.map((count, index) => `${SHIFTS[index]}: ${count}`).join(', ');

  return (
    <section className="ops-panel attendance-panel" aria-labelledby="attendance-title">
      <div className="analytics-panel-heading">
        <div>
          <h2 id="attendance-title">Shift attendance</h2>
          <p>Today’s check-ins by role</p>
        </div>
        <Link className="analytics-report-link" to="/employees" aria-label="View employees" title="View employees">
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <div className="attendance-metric-row">
        <div className="attendance-metric" aria-live="polite">
          <strong>{NUMBER.format(total)}</strong>
          <span>{activeRole ? `${activeRole.label} check-ins` : 'Total check-ins'}</span>
        </div>
        {activeRole && (
          <button className="attendance-reset" type="button" onClick={() => setRoleFilter('')}>
            Clear filter
          </button>
        )}
      </div>
      <div className="attendance-chart">
        <Bar
          aria-label={`${activeRole?.label || 'All roles'} check-ins. ${summary}`}
          data={chartData}
          options={attendanceChartOptions}
        />
      </div>
      <div className="attendance-legend" role="group" aria-label="Filter attendance by role">
        {ROLES.map((role) => (
          <button
            key={role.key}
            type="button"
            aria-pressed={roleFilter === role.key}
            onClick={() => setRoleFilter(roleFilter === role.key ? '' : role.key)}
          >
            <i className="analytics-swatch" style={{ background: role.color }} aria-hidden="true" />
            {role.label}
          </button>
        ))}
      </div>
      <div className="attendance-shifts" role="group" aria-label="Shift attendance reports">
        {SHIFTS.map((shift, index) => (
          <Link key={shift} to={`/attendance/shift/${shiftKeyFromName(shift)}`}>
            <span>{shift}<ArrowUpRight size={11} aria-hidden="true" /></span>
            <strong>{NUMBER.format(counts[index])} {counts[index] === 1 ? 'check-in' : 'check-ins'}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ReportHeading({ id, title, to, icon: Icon }) {
  const description = `Open ${title.toLowerCase()}`;
  return (
    <div className="analytics-panel-heading analytics-card-heading">
      <div>
        <span className="analytics-report-icon"><Icon size={16} aria-hidden="true" /></span>
        <h2 id={id}>{title}</h2>
      </div>
      <Link className="analytics-report-link" to={to} aria-label={description} title={description}>
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

function StatusBreakdown({ title, statuses, unit, spacious = false }) {
  const [active, setActive] = useState(null);
  const total = statuses.reduce((sum, item) => sum + item.count, 0);
  const selection = active == null ? null : statuses[active];
  const colors = total ? statuses.map(({ color }, index) =>
    active == null || active === index ? color : `${color}40`,
  ) : ['#d1eadf'];
  const chartData = {
    labels: total ? statuses.map((status) => status.label) : ['No records'],
    datasets: [{
      data: total ? statuses.map((status) => status.count) : [1],
      backgroundColor: colors,
      hoverBackgroundColor: colors,
      borderWidth: 0,
      borderRadius: spacious ? 5 : 3,
      spacing: total ? 4 : 0,
    }],
  };

  function toggleStatus(index) {
    setActive((previous) => previous === index ? null : index);
  }

  return (
    <div className="analytics-donut-layout">
      <div className="analytics-donut">
        <Doughnut
          aria-hidden="true"
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            cutout: spacious ? '73%' : '77%',
            onClick(_event, elements) {
              const segment = elements[0];
              if (total && segment) toggleStatus(segment.index);
            },
            onHover(_event, elements, chart) {
              chart.canvas.style.cursor = total && elements.length ? 'pointer' : '';
            },
            plugins: { legend: { display: false }, tooltip: { ...tooltip, enabled: total > 0 } },
          }}
        />
        <div className="analytics-donut-total" role="status">
          <strong>{NUMBER.format(selection?.count ?? total)}</strong>
          <span>{selection?.label || unit}</span>
        </div>
      </div>
      <div className="analytics-status-list" role="group" aria-label={`${title} breakdown`}>
        {statuses.map(({ label, count, color }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === index}
            onClick={() => toggleStatus(index)}
          >
            <i className="analytics-swatch" style={{ background: color }} aria-hidden="true" />
            <span>{label}</span>
            <strong>{NUMBER.format(count)}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

export function BinStatusPanel({ bins, canManage }) {
  return (
    <section className="ops-panel status-panel" aria-labelledby="bin-status-title">
      <div className="analytics-panel-heading">
        <div>
          <h2 id="bin-status-title">Today’s bin status</h2>
          <p>Current sensor readings</p>
        </div>
        {canManage && (
          <Link className="analytics-report-link" to="/bins" aria-label="Manage bins" title="Manage bins">
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        )}
      </div>
      <StatusBreakdown
        title="Today’s bin status"
        unit="Monitored bins"
        spacious
        statuses={[
          { label: 'Empty', count: bins.Empty, color: '#059669' },
          { label: 'Filled', count: bins.Filled, color: '#dda44d' },
          { label: 'Offline', count: bins.Offline, color: '#8499a8' },
        ]}
      />
    </section>
  );
}

function StatusReport({ id, title, to, icon, statuses, unit, spacious = false }) {
  return (
    <section className={`ops-panel ${spacious ? 'status-panel' : 'operations-report'}`} aria-labelledby={id}>
      <ReportHeading id={id} title={title} to={to} icon={icon} />
      <StatusBreakdown title={title} statuses={statuses} unit={unit} spacious={spacious} />
    </section>
  );
}

export function RouteClearancePanel({ routes }) {
  return (
    <StatusReport
      id="ops-route-clearance"
      title="Route clearance"
      to="/work-reports"
      icon={Route}
      unit="Routes"
      spacious
      statuses={[
        { label: 'Completed', count: routes.completed, color: '#059669' },
        { label: 'In progress', count: routes.inProgress, color: '#6e9bb4' },
      ]}
    />
  );
}

export function SegregationReport() {
  const [months] = useState(recentMonths);
  const [mode, setMode] = useState('day');
  const [date, setDate] = useState(todayStr);
  const [monthValue, setMonthValue] = useState(months[0].value);
  const selected = months.find((item) => item.value === monthValue) || months[0];
  const summary = wasteBuckets({ mode, date, year: selected.year, month: selected.month });
  const slices = WASTE_SERIES.filter((series) => summary.totals[series.key] > 0);
  const chartData = {
    labels: slices.map((series) => series.label),
    datasets: [{
      data: slices.map((series) => summary.totals[series.key]),
      backgroundColor: slices.map((series) => series.color),
      borderWidth: 0,
      hoverOffset: 4,
    }],
  };

  return (
    <section className="ops-panel operations-report segregation-report" aria-labelledby="ops-segregation">
      <div className="segregation-report-heading">
        <ReportHeading id="ops-segregation" title="Segregation" to="/segregation" icon={Recycle} />
        <WastePeriodControls
          mode={mode}
          onMode={setMode}
          date={date}
          onDate={setDate}
          monthValue={monthValue}
          onMonth={setMonthValue}
          months={months}
        />
      </div>
      <p className="analytics-segregation-note">Wet waste, and dry waste split into plastic, cardboard, thermocol, and other.</p>
      <dl className="analytics-segregation analytics-segregation-pair">
        <div className="analytics-seg-accent">
          <dt>Wet collected</dt>
          <dd>{WEIGHT.format(summary.wet)} kg</dd>
        </div>
        <div className="analytics-seg-steel">
          <dt>Dry collected</dt>
          <dd>{WEIGHT.format(summary.dry)} kg</dd>
        </div>
      </dl>
      {summary.weight > 0 ? (
        <div className="segregation-chart">
          <div className="segregation-donut">
            <Doughnut
              aria-label={`Segregation by type, ${WEIGHT.format(summary.weight)} kilograms`}
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                cutout: '62%',
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    ...tooltip,
                    callbacks: {
                      label: (item) => `${item.label}: ${WEIGHT.format(item.raw)} kg`,
                    },
                  },
                },
              }}
            />
          </div>
          <ul className="waste-legend segregation-type-list">
            {WASTE_SERIES.map((series) => (
              <li key={series.key}>
                <i style={{ background: series.color }} aria-hidden="true" />
                <span>{series.label}</span>
                <strong>{WEIGHT.format(summary.totals[series.key])} kg</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="collection-chart-empty segregation-empty" role="status">No collections logged in this period.</p>
      )}
    </section>
  );
}

const MUSTER_STATIC_URL = `${import.meta.env.BASE_URL}muster/Muster_roll.xlsx`;

export function MusterExport() {
  const [currentYear, currentMonth] = todayStr().split('-');
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [error, setError] = useState('');
  const firstYear = Math.min(2022, Number(currentYear));
  const lastYear = Math.max(2027, Number(currentYear) + 1);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => lastYear - index);

  async function handleExport(event) {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(MUSTER_STATIC_URL);
      if (!response.ok) throw new Error('missing muster file');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Muster_${month}_${year}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError('The muster roll could not be downloaded. Please try again.');
    }
  }

  return (
    <section className="ops-panel analytics-muster" aria-labelledby="muster-title">
      <div className="analytics-muster-caption">
        <span className="analytics-report-icon"><FileSpreadsheet size={18} aria-hidden="true" /></span>
        <div>
          <h2 id="muster-title">Muster roll</h2>
          <p>Monthly attendance export</p>
        </div>
      </div>
      <form onSubmit={handleExport}>
        <label>
          Month
          <select className="form-control" value={month} onChange={(event) => setMonth(event.target.value)}>
            {MONTHS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Year
          <select className="form-control" value={year} onChange={(event) => setYear(event.target.value)}>
            {years.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button type="submit" className="ops-button ops-button-primary">
          <Download size={16} aria-hidden="true" /> Download Excel
        </button>
      </form>
      {error && <p className="analytics-export-error" role="alert">{error}</p>}
    </section>
  );
}

