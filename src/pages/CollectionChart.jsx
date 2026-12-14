import { useState } from 'react';
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { ChevronDown } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { todayStr } from '../data/api';
import { recentMonths, WASTE_SERIES, wasteBuckets } from '../utils/wasteSeries';
import './CollectionChart.css';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const weightFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });
const chartFont = { family: 'Plus Jakarta Sans, system-ui, sans-serif', size: 11, weight: 500 };

function WastePeriodFilter({ mode, onMode, date, onDate, monthValue, onMonth, months }) {
  return (
    <div className="waste-period">
      <div className="collection-chart-period" role="group" aria-label="Collection period">
        <button type="button" aria-pressed={mode === 'day'} onClick={() => onMode('day')}>Day</button>
        <button type="button" aria-pressed={mode === 'month'} onClick={() => onMode('month')}>Month</button>
      </div>
      {mode === 'day' ? (
        <input
          className="form-control waste-period-input"
          type="date"
          aria-label="Day"
          max={todayStr()}
          value={date}
          onChange={(event) => onDate(event.target.value)}
        />
      ) : (
        <select
          className="form-control waste-period-input"
          aria-label="Month"
          value={monthValue}
          onChange={(event) => onMonth(event.target.value)}
        >
          {months.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      )}
    </div>
  );
}

function CollectionPlot({ points }) {
  const data = {
    labels: points.map((point) => point.label),
    datasets: WASTE_SERIES.map((series) => ({
      label: series.label,
      data: points.map((point) => point[series.key]),
      backgroundColor: series.color,
      hoverBackgroundColor: series.color,
      borderWidth: 0,
      borderRadius: 3,
      maxBarThickness: 28,
      stack: 'waste',
    })),
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    layout: { padding: { top: 6, right: 4 } },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        border: { color: '#d1eadf' },
        ticks: { color: '#3f6b58', font: chartFont, maxRotation: 0, maxTicksLimit: 8, padding: 6 },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        suggestedMax: 10,
        border: { display: false, dash: [4, 4] },
        grid: { color: '#d1eadf', drawTicks: false },
        ticks: {
          color: '#3f6b58',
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
        padding: 10,
        cornerRadius: 8,
        titleFont: { ...chartFont, weight: 700 },
        bodyFont: chartFont,
        filter: (item) => item.raw > 0,
        callbacks: {
          label: (item) => `${item.dataset.label}: ${weightFormat.format(item.raw)} kg`,
          footer: (items) => {
            const total = items.reduce((sum, item) => sum + Number(item.raw || 0), 0);
            return `Total ${weightFormat.format(total)} kg`;
          },
        },
      },
    },
  };

  return <Bar aria-hidden="true" data={data} options={options} />;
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
              {WASTE_SERIES.map((series) => <th key={series.key} scope="col">{series.label}</th>)}
              <th scope="col">Total kg</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.label}</th>
                {WASTE_SERIES.map((series) => (
                  <td key={series.key}>{point[series.key] ? weightFormat.format(point[series.key]) : '—'}</td>
                ))}
                <td>{point.weight ? weightFormat.format(point.weight) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function WastePeriodControls(props) {
  return <WastePeriodFilter {...props} />;
}

export default function CollectionChart() {
  const [months] = useState(recentMonths);
  const [mode, setMode] = useState('day');
  const [date, setDate] = useState(todayStr);
  const [monthValue, setMonthValue] = useState(months[0].value);
  const selected = months.find((item) => item.value === monthValue) || months[0];
  const { count, weight, points } = wasteBuckets({
    mode,
    date,
    year: selected.year,
    month: selected.month,
  });
  const hourly = mode === 'day';

  return (
    <section className="ops-panel collection-chart" aria-labelledby="collection-chart-title">
      <div className="collection-chart-heading">
        <div>
          <h2 id="collection-chart-title">Collection activity</h2>
          <p>{hourly ? 'Waste weight by hour and type' : 'Waste weight by day and type'}</p>
        </div>
        <WastePeriodFilter
          mode={mode}
          onMode={setMode}
          date={date}
          onDate={setDate}
          monthValue={monthValue}
          onMonth={setMonthValue}
          months={months}
        />
      </div>

      <div className="collection-chart-metric" aria-live="polite">
        <strong>{weightFormat.format(weight)} <span>kg</span></strong>
        <span className="collection-chart-count">{count} {count === 1 ? 'collection' : 'collections'}</span>
      </div>

      <div className="collection-chart-plot">
        {count > 0
          ? <CollectionPlot points={points} />
          : <p className="collection-chart-empty" role="status">No collections logged in this period.</p>}
      </div>

      {count > 0 && (
        <div className="collection-chart-footer">
          <ul className="waste-legend" aria-label="Waste types">
            {WASTE_SERIES.map((series) => (
              <li key={series.key}><i style={{ background: series.color }} aria-hidden="true" />{series.label}</li>
            ))}
          </ul>
          <CollectionValues points={points} hourly={hourly} />
        </div>
      )}
    </section>
  );
}
