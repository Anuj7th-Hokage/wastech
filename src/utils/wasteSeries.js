import { getCollectionsReport } from '../data/api';
import { addDays, calendarDateFromTs, formatDate, todayStr } from './dates';
import { collectionSubtype, collectionType, WET_TYPE } from './wasteTypes';

export const WASTE_SERIES = [
  { key: 'Wet', label: 'Wet', color: '#10b981' },
  { key: 'Plastic', label: 'Plastic', color: '#3b82f6' },
  { key: 'Cardboard', label: 'Cardboard', color: '#0284c7' },
  { key: 'Thermocol', label: 'Thermocol', color: '#6366f1' },
  { key: 'Other', label: 'Other', color: '#64748b' },
];

const DAY_START = 6;
const DAY_END = 18;

function emptyWeights() {
  return Object.fromEntries(WASTE_SERIES.map((series) => [series.key, 0]));
}

function seriesKey(row) {
  return collectionType(row) === WET_TYPE ? 'Wet' : collectionSubtype(row);
}

export function recentMonths(count = 4) {
  const today = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1);
    const month = date.getMonth() + 1;
    return {
      value: `${date.getFullYear()}-${String(month).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      year: date.getFullYear(),
      month,
    };
  });
}

function monthDays(year, month) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const last = formatDate(new Date(year, month, 0));
  const today = todayStr();
  const end = start <= today && last > today ? today : last;
  const days = [];
  if (start <= end) {
    for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) days.push(cursor);
  }
  return { start, end, days };
}

export function wasteBuckets({ mode, date, year, month }) {
  const day = date || todayStr();
  const range = mode === 'month'
    ? monthDays(year, month)
    : { start: day, end: day, days: [day] };
  const records = range.start <= range.end ? getCollectionsReport({ from: range.start, to: range.end }) : [];
  const dayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
  const points = mode === 'day'
    ? Array.from({ length: DAY_END - DAY_START + 1 }, (_, index) => {
      const hour = DAY_START + index;
      return { key: hour, label: `${String(hour).padStart(2, '0')}:00`, count: 0, weight: 0, ...emptyWeights() };
    })
    : range.days.map((item) => ({
      key: item,
      label: dayFormat.format(new Date(`${item}T12:00:00`)),
      count: 0,
      weight: 0,
      ...emptyWeights(),
    }));
  const index = new Map(points.map((point, position) => [point.key, position]));
  const totals = emptyWeights();
  let count = 0;
  let weight = 0;

  records.forEach((record) => {
    const kg = Number(record.weight_kg);
    if (!Number.isFinite(kg) || kg < 0) return;
    const key = mode === 'day'
      ? Number.parseInt(String(record.collected_at).slice(11, 13), 10)
      : calendarDateFromTs(record.collected_at);
    const point = points[index.get(key)];
    const series = seriesKey(record);
    if (!point || totals[series] == null) return;
    point[series] += kg;
    point.weight += kg;
    point.count += 1;
    totals[series] += kg;
    count += 1;
    weight += kg;
  });

  return {
    count,
    weight,
    wet: totals.Wet,
    dry: weight - totals.Wet,
    totals,
    points,
  };
}
