export function todayStr() {
  const d = new Date();
  return formatDate(d);
}

export function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return formatDate(d);
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return formatDate(d);
}

export function wholeDaysBetween(fromStr, toStr = todayStr()) {
  const a = new Date(fromStr + 'T00:00:00');
  const b = new Date(toStr + 'T00:00:00');
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

export function weekdayName(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

/** Convert HH:mm or HH:mm:ss to 12-hour like "2:05 pm" */
export function to12Hour(time) {
  if (!time) return '-';
  let t = String(time).trim();
  if (t.includes('T')) t = t.split('T')[1];
  if (t.includes(' ')) {
    const parts = t.split(' ');
    t = parts.length > 1 && parts[1].includes(':') ? parts[1] : parts[0];
  }
  const [hStr, mStr] = t.split(':');
  let h = parseInt(hStr, 10);
  const m = (mStr || '00').slice(0, 2);
  if (Number.isNaN(h)) return '-';
  const ampm = h >= 12 ? 'pm' : 'am';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

/** Extract time part from timestamp for display */
export function extractTimePart(ts) {
  if (!ts) return '12:00 am';
  let t = String(ts);
  if (t.includes('T')) t = t.split('T')[1];
  else if (t.includes(' ')) t = t.split(' ').slice(-1)[0];
  return to12Hour(t);
}

export function shiftFromInTime(timeIn) {
  if (!timeIn) return 'Shift 3';
  const [h, m] = timeIn.split(':').map(Number);
  const mins = h * 60 + (m || 0);
  if (mins >= 7 * 60 && mins < 14 * 60) return 'Shift 1';
  if (mins >= 14 * 60 && mins < 21 * 60) return 'Shift 2';
  return 'Shift 3';
}

export function shiftKeyFromName(name) {
  if (name === 'Shift 1') return 'shift1';
  if (name === 'Shift 2') return 'shift2';
  return 'shift3';
}

export function shiftMeta(shiftKey) {
  const map = {
    shift1: { name: 'Shift 1', timing: '7:00 am – 2:00 pm', pdfNum: '1' },
    shift2: { name: 'Shift 2', timing: '2:00 pm – 9:00 pm', pdfNum: '2' },
    shift3: { name: 'Shift 3', timing: '9:00 pm – 7:00 am', pdfNum: '3' },
  };
  return map[shiftKey] || map.shift1;
}

export function dateInRange(dateStr, from, to) {
  return dateStr >= from && dateStr <= to;
}

export function calendarDateFromTs(ts) {
  if (!ts) return '';
  const s = String(ts);
  if (s.includes('T')) return s.split('T')[0];
  if (s.includes(' ')) return s.split(' ')[0];
  return s.slice(0, 10);
}
