import { useState } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { ChevronDown } from 'lucide-react';
import { Bar, Line } from 'react-chartjs-2';
import { getCollectionsReport } from '../data/api';
import { addDays, calendarDateFromTs } from '../utils/dates';
import './CollectionChart.css';

ChartJS.register(BarElement, CategoryScale, Filler, LineElement, LinearScale, PointElement, Tooltip);

const periods = [
  { days: 1, label: 'Today' },
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
];

const weightFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const dayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const chartFont = { family: 'Plus Jakarta Sans, system-ui, sans-serif', size: 11, weight: 500 };
const chartColor = '#059669';
const gridColor = '#d1eadf';
const axisColor = '#3f6b58';

function collectionSeries(date, days) {
  const hourly = days === 1;
  const startDate = addDays(date, 1 - days);
  const buckets = new Map();
  let count = 0;
  let weight = 0;

  for (const record of getCollectionsReport({ from: startDate, to: date })) {
    const amount = Number(record.weight_kg);
    if (record.weight_kg == null || record.weight_kg === '' || !Number.isFinite(amount) || amount < 0) continue;

    const hour = Number.parseInt(String(record.collected_at).slice(11, 13), 10);
    if (hourly && !(hour >= 0 && hour < 24)) continue;

    const key = hourly ? hour : calendarDateFromTs(record.collected_at);
    const bucket = buckets.get(key) ?? { count: 0, weight: 0 };
    bucket.count += 1;
    bucket.weight += amount;
    buckets.set(key, bucket);
    count += 1;
    weight += amount;
  }

  const hours = [...buckets.keys()];
  const firstHour = hourly && hours.length ? Math.min(...hours) : 0;
  const length = hourly ? (hours.length ? Math.max(...hours) - firstHour + 1 : 0) : days;
  const points = Array.from({ length }, (_, index) => {
    const key = hourly ? firstHour + index : addDays(startDate, index);
    const label = hourly
      ? `${String(key).padStart(2, '0')}:00`
      : dayFormat.format(new Date(`${key}T12:00:00`));
    return { key, label, ...buckets.get(key) };
  });

  return { count, weight, points };
}

function CollectionPlot({ points, hourly }) {
  const Chart = hourly ? Line : Bar;
  const series = hourly
    ? {
        borderColor: chartColor,
        borderWidth: 2.5,
        backgroundColor: '#ecfdf5',
        fill: 'origin',
        cubicInterpolationMode: 'monotone',
        pointBackgroundColor: '#fff',
        pointBorderColor: chartColor,
        pointBorderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 5,
        spanGaps: false,
      }
    : {
        backgroundColor: '#518fba',
        hoverBackgroundColor: chartColor,
        borderRadius: 5,
        maxBarThickness: 42,
        minBarLength: 2,
      };
  const data = {
    labels: points.map(({ label }) => label),
    datasets: [{ ...series, data: points.map((point) => point.weight ?? null) }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: hourly ? { mode: 'index', intersect: false, axis: 'x' } : { mode: 'nearest', intersect: true },
    layout: { padding: { top: 5, right: 8 } },
    scales: {
      x: {
        offset: !hourly || points.length === 1,
        grid: { display: false },
        border: { color: gridColor },
        ticks: { color: axisColor, font: chartFont, maxRotation: 0, maxTicksLimit: 7, padding: 6 },
      },
      y: {
        beginAtZero: true,
        suggestedMax: 10,
        border: { display: false, dash: [4, 4] },
        grid: { color: gridColor, drawTicks: false },
        ticks: {
          color: axisColor,
          font: chartFont,
          maxTicksLimit: 5,
          padding: 8,
          callback: (value) => `${weightFormat.format(value)} kg`,
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#064e3b',
        displayColors: false,
        padding: 10,
        cornerRadius: 8,
        titleFont: { ...chartFont, weight: 700 },
        bodyFont: chartFont,
        callbacks: {
          label: ({ dataIndex }) => {
            const { weight, count } = points[dataIndex];
            return `${weightFormat.format(weight)} kg · ${count} ${count === 1 ? 'collection' : 'collections'}`;
          },
        },
      },
    },
  };

  return <Chart aria-hidden="true" data={data} options={options} />;
}

function CollectionValues({ points, hourly }) {
  return (
    <details className="collection-chart-values">
      <summary>
        View chart data <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <div className="collection-chart-table" tabIndex={0} role="region" aria-label="Collection chart data">
        <table>
          <thead>
            <tr>
              <th scope="col">{hourly ? 'Hour starting' : 'Date'}</th>
              <th scope="col">Collections</th>
              <th scope="col">Weight (kg)</th>
            </tr>
          </thead>
          <tbody>
            {points.map(({ key, label, count, weight }) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td>{count ?? '—'}</td>
                <td>{weight == null ? 'No records' : weightFormat.format(weight)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function CollectionChart({ date }) {
  const [days, setDays] = useState(1);
  const hourly = days === 1;
  const { count, weight, points } = collectionSeries(date, days);

  return (
    <section className="ops-panel collection-chart" aria-labelledby="collection-chart-title">
      <div className="collection-chart-heading">
        <div>
          <h2 id="collection-chart-title">Collection activity</h2>
          <p>Logged waste weight by {hourly ? 'hour' : 'day'}</p>
        </div>
        <div className="collection-chart-period" role="group" aria-label="Collection period">
          {periods.map((period) => (
            <button
              type="button"
              key={period.days}
              aria-pressed={days === period.days}
              onClick={() => setDays(period.days)}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      <div className="collection-chart-metric" aria-live="polite">
        <strong>{weightFormat.format(weight)} <span>kg</span></strong>
        <span className="collection-chart-count">{count} {count === 1 ? 'collection' : 'collections'}</span>
      </div>

      <div className="collection-chart-plot">
        {count > 0
          ? <CollectionPlot points={points} hourly={hourly} />
          : <p className="collection-chart-empty" role="status">No collections logged in this period.</p>}
      </div>

      {count > 0 && (
        <div className="collection-chart-footer">
          <span className="collection-chart-key"><i aria-hidden="true" /> Waste collected</span>
          <CollectionValues points={points} hourly={hourly} />
        </div>
      )}
    </section>
  );
}
