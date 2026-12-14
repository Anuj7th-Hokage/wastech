import { createSeed, IMEI_ALIASES, USERS } from './seed';
import {
  todayStr,
  daysAgo,
  wholeDaysBetween,
  weekdayName,
  shiftFromInTime,
  calendarDateFromTs,
  dateInRange,
} from '../utils/dates';
import { PRESENT_DESIGNATIONS, STREAM_ORDER } from '../utils/streams';
import { collectionSubtype, collectionType, DRY_SUBTYPES, WET_TYPE } from '../utils/wasteTypes';

let db = createSeed();

function nextId(key) {
  db.counters[key] = (db.counters[key] || 0) + 1;
  return db.counters[key];
}

function clone(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}

function placeForBin(bin) {
  const stop = db.routeStops.find((s) => Number(s.bin_id) === Number(bin.id));
  return {
    route_name: bin.route_name || stop?.route_name || null,
    location: bin.location || stop?.bin_location || bin.details || '',
  };
}

export function resetDb() {
  db = createSeed();
}

export function login(username, password) {
  const user = USERS.find((u) => u.username === username && u.password === password);
  if (!user) return { ok: false, reason: 'invalid' };
  if (user.designation !== 'Admin' && user.designation !== 'Client') {
    return { ok: false, reason: 'role' };
  }
  return {
    ok: true,
    role: user.designation === 'Admin' ? 'admin' : 'client',
    designation: user.designation,
  };
}

/* ---------- Bins ---------- */
export function getBins(filter = 'All') {
  let list = clone(db.bins);
  if (filter && filter !== 'All') {
    list = list.filter((b) => b.bin_sensor === '1' && b.sensor_status === filter);
  }
  return list.map((b) => ({ ...b, ...placeForBin(b) }));
}

export function getBin(id) {
  const bin = db.bins.find((b) => b.id === Number(id));
  return bin ? clone({ ...bin, ...placeForBin(bin) }) : undefined;
}

export function getBinByNo(binNo) {
  const bin = db.bins.find((b) => b.bin_no === binNo);
  return bin ? clone({ ...bin, ...placeForBin(bin) }) : undefined;
}

export function addBin(data) {
  const bin = {
    id: nextId('bin'),
    bin_no: data.bin_no,
    bin_type: data.bin_type,
    details: data.details || '',
    qrcode: null,
    sensor_status: 'Empty',
    bin_sensor: '1',
    location: data.location || '',
    route_name: data.route_name || null,
  };
  db.bins.push(bin);
  // Link the new bin onto the selected route as a stop.
  if (data.route_name) {
    db.routeStops.push({
      id: nextId('routeStop'),
      route_name: data.route_name,
      area: data.area || 'General',
      bin_location: data.location || data.details || data.bin_no,
      bin_id: bin.id,
      start_time: data.start_time || '09:00',
      end_time: data.end_time || '09:30',
    });
  }
  return clone(bin);
}

export function updateBin(id, data) {
  const bin = db.bins.find((b) => b.id === Number(id));
  if (!bin) return null;
  Object.assign(bin, {
    bin_no: data.bin_no,
    bin_type: data.bin_type,
    details: data.details || '',
    location: data.location || '',
  });
  const stop = db.routeStops.find((s) => Number(s.bin_id) === Number(id));
  if (stop && data.location) stop.bin_location = data.location;
  return clone({ ...bin, ...placeForBin(bin) });
}

export function deleteBin(id) {
  const i = db.bins.findIndex((b) => b.id === Number(id));
  if (i < 0) return false;
  db.bins.splice(i, 1);
  return true;
}

export function generateBinQr(id) {
  const bin = db.bins.find((b) => b.id === Number(id));
  if (!bin) return null;
  bin.qrcode = bin.bin_no;
  return clone(bin);
}

export function getBinAlerts(binId, date) {
  return clone(
    db.binAlerts.filter((a) => a.bin_id === Number(binId) && a.date === date)
  );
}

export function getBinStatusCounts() {
  const sensed = db.bins.filter((b) => b.bin_sensor === '1');
  return {
    Filled: sensed.filter((b) => b.sensor_status === 'Filled').length,
    Empty: sensed.filter((b) => b.sensor_status === 'Empty').length,
    Offline: sensed.filter((b) => b.sensor_status === 'Offline').length,
  };
}

export function getActiveStreamsForBins() {
  const active = new Set(
    db.segStreams.filter((s) => s.is_active === 1).map((s) => s.stream)
  );
  // Bin dropdown uses the 7 main stream names; filter by active matching names
  // Also map hazardous industrial streams under "Hazardous" if any hazard stream active
  const main = STREAM_ORDER.filter((name) => {
    if (['Wet', 'Dry', 'Sanitary', 'Special Care'].includes(name)) return active.has(name);
    if (name === 'Hazardous') {
      return (
        active.has('Hazardous') ||
        db.segStreams.some(
          (s) => s.category === 'Hazardous Industrial Waste' && s.is_active === 1
        )
      );
    }
    if (name === 'E-Waste') {
      return (
        active.has('E-Waste') ||
        db.segStreams.some((s) => s.category === 'E-Waste & Batteries' && s.is_active === 1)
      );
    }
    if (name === 'Scrap') {
      return (
        active.has('Scrap') ||
        db.segStreams.some(
          (s) => s.category === 'Recyclable Industrial Scrap' && s.is_active === 1
        )
      );
    }
    return active.has(name);
  });
  return main;
}

/* ---------- Vehicles ---------- */
export function getVehicles() {
  return clone(db.vehicles);
}

export function getVehicle(id) {
  return clone(db.vehicles.find((v) => v.id === Number(id)) ?? null);
}

export function addVehicle(data) {
  const v = {
    id: nextId('vehicle'),
    vehicle_no: data.vehicle_no,
    vehicle_name: data.vehicle_name,
    details: data.details || '',
    attachment: data.attachment || null,
    imei: data.imei || null,
  };
  db.vehicles.push(v);
  return clone(v);
}

export function updateVehicle(id, data) {
  const v = db.vehicles.find((x) => x.id === Number(id));
  if (!v) return null;
  v.vehicle_no = data.vehicle_no;
  v.vehicle_name = data.vehicle_name;
  v.details = data.details || '';
  if (data.attachment !== undefined && data.attachment !== null && data.attachment !== '') {
    v.attachment = data.attachment;
  }
  return clone(v);
}

export function deleteVehicle(id) {
  const i = db.vehicles.findIndex((v) => v.id === Number(id));
  if (i < 0) return false;
  db.vehicles.splice(i, 1);
  return true;
}

export function resolveImei(imei) {
  return IMEI_ALIASES[imei] || imei;
}

export function findVehicleByImeiOrNo(vehicleNo, imei) {
  const canonical = resolveImei(imei);
  const byImei = imei && db.vehicles.find((v) => v.imei === canonical || v.imei === imei);
  return clone(byImei || db.vehicles.find((v) => v.vehicle_no === vehicleNo) || null);
}

export function getLatestGps(imei) {
  const canonical = resolveImei(imei);
  const now = Date.now();
  const points = db.gpsPoints
    .filter((p) => (p.imei === canonical || p.imei === imei) && Date.parse(p.LocationTime) <= now)
    .sort((a, b) => String(b.LocationTime).localeCompare(String(a.LocationTime)));
  return points.length ? clone(points[0]) : null;
}

export function getGpsByDate(imei, date) {
  const canonical = resolveImei(imei);
  return clone(
    db.gpsPoints
      .filter(
        (p) =>
          (p.imei === canonical || p.imei === imei) &&
          calendarDateFromTs(p.LocationTime) === date
      )
      .sort((a, b) => String(a.LocationTime).localeCompare(String(b.LocationTime)))
  );
}

export function getGpsPoint(id) {
  return clone(db.gpsPoints.find((p) => p.id === Number(id)));
}

export function getGpsRange(imei, startId, endId) {
  const canonical = resolveImei(imei);
  const lo = Math.min(Number(startId), Number(endId));
  const hi = Math.max(Number(startId), Number(endId));
  return clone(
    db.gpsPoints
      .filter(
        (p) =>
          (p.imei === canonical || p.imei === imei) && p.id >= lo && p.id <= hi
      )
      .sort((a, b) => a.id - b.id)
  );
}

/* ---------- Employees ---------- */
export function getEmployees() {
  return clone(db.employees);
}

export function getEmployee(id) {
  return clone(db.employees.find((e) => e.id === Number(id)));
}

export function addEmployee(data) {
  const e = {
    id: nextId('employee'),
    employee_id: data.employee_id,
    employee_name: data.employee_name,
    designation: data.designation,
    mobile_no: data.mobile_no,
    username: data.username,
    password: data.password,
    detail: data.detail || '',
    attachment: data.attachment || null,
  };
  db.employees.push(e);
  return clone(e);
}

export function updateEmployee(id, data) {
  const e = db.employees.find((x) => x.id === Number(id));
  if (!e) return null;
  e.employee_id = data.employee_id;
  e.employee_name = data.employee_name;
  e.designation = data.designation;
  e.mobile_no = data.mobile_no;
  e.detail = data.detail || '';
  if (data.attachment) e.attachment = data.attachment;
  return clone(e);
}

export function deleteEmployee(id) {
  const i = db.employees.findIndex((e) => e.id === Number(id));
  if (i < 0) return false;
  db.employees.splice(i, 1);
  return true;
}

/* ---------- Attendance ---------- */
export function getAttendanceForEmployee(employeeId, from, to) {
  return clone(
    db.attendance.filter(
      (a) => a.employee_id === Number(employeeId) && dateInRange(a.date, from, to)
    )
  );
}

export function getAttendanceForShift(shiftName, date) {
  return clone(
    db.attendance.filter(
      (a) => a.date === date && shiftFromInTime(a.time_in) === shiftName
    )
  );
}

export function getAttendanceForMonth(mm, yyyy) {
  const prefix = `${yyyy}-${mm}`;
  return clone(db.attendance.filter((a) => a.date.startsWith(prefix)));
}

export function getTodayAttendanceByShift() {
  const today = todayStr();
  const rows = db.attendance.filter((a) => a.date === today);
  const shifts = ['Shift 1', 'Shift 2', 'Shift 3'];
  const chart = {};
  const present = {};
  shifts.forEach((s) => {
    chart[s] = {};
    present[s] = 0;
  });
  rows.forEach((a) => {
    const s = shiftFromInTime(a.time_in);
    chart[s][a.designation] = (chart[s][a.designation] || 0) + 1;
    if (PRESENT_DESIGNATIONS.includes(a.designation)) {
      present[s] += 1;
    }
  });
  return { chart, present };
}

export function addAttendance(data) {
  const emp = db.employees.find((e) => e.id === Number(data.employee_id));
  const row = {
    id: nextId('attendance'),
    employee_id: Number(data.employee_id),
    employee_name: emp ? emp.employee_name : data.employee_name,
    designation: emp ? emp.designation : data.designation,
    date: data.date,
    time_in: normalizeTime(data.time_in),
    time_out: normalizeTime(data.time_out),
    created_date: todayStr(),
    day: weekdayName(data.date),
  };
  db.attendance.push(row);
  return clone(row);
}

export function updateAttendance(id, data) {
  const a = db.attendance.find((x) => x.id === Number(id));
  if (!a) return null;
  a.time_in = normalizeTime(data.time_in);
  a.time_out = normalizeTime(data.time_out);
  return clone(a);
}

export function deleteAttendance(id) {
  const i = db.attendance.findIndex((a) => a.id === Number(id));
  if (i < 0) return false;
  db.attendance.splice(i, 1);
  return true;
}

function normalizeTime(t) {
  if (!t) return t;
  if (t.length === 5) return `${t}:00`;
  return t;
}

/* ---------- Routes ---------- */
export function getRoutes() {
  return clone(db.routes);
}

export function addRoute(route_name) {
  if (db.routes.some((r) => r.route_name === route_name)) {
    return { ok: false, reason: 'exists' };
  }
  const r = { id: nextId('route'), route_name };
  db.routes.push(r);
  return { ok: true, route: clone(r) };
}

export function updateRoute(id, route_name) {
  const r = db.routes.find((x) => x.id === Number(id));
  if (!r) return { ok: false, reason: 'missing' };
  if (db.routes.some((x) => x.route_name === route_name && x.id !== r.id)) {
    return { ok: false, reason: 'exists' };
  }
  const old = r.route_name;
  r.route_name = route_name;
  db.routeStops.forEach((s) => {
    if (s.route_name === old) s.route_name = route_name;
  });
  return { ok: true, route: clone(r) };
}

export function deleteRoute(id) {
  const r = db.routes.find((x) => x.id === Number(id));
  if (!r) return false;
  db.routeStops = db.routeStops.filter((s) => s.route_name !== r.route_name);
  db.routes = db.routes.filter((x) => x.id !== Number(id));
  return true;
}

export function getRouteStops(routeName) {
  return clone(db.routeStops.filter((s) => s.route_name === routeName));
}

export function addRouteStop(data) {
  const start = data.start_time;
  const end = data.end_time;
  if (end <= start) return { ok: false, reason: 'time' };
  const stop = {
    id: nextId('routeStop'),
    route_name: data.route_name,
    area: data.area,
    bin_location: data.bin_location,
    bin_id: Number(data.bin_id),
    start_time: start,
    end_time: end,
  };
  db.routeStops.push(stop);
  return { ok: true, stop: clone(stop) };
}

export function deleteRouteStop(id) {
  const i = db.routeStops.findIndex((s) => s.id === Number(id));
  if (i < 0) return false;
  db.routeStops.splice(i, 1);
  return true;
}

/* ---------- Works ---------- */
export function getWorksByDate(date) {
  return clone(db.works.filter((w) => w.date === date));
}

export function getWork(id) {
  return clone(db.works.find((w) => w.id === Number(id)));
}

export function getWorkLines(workId) {
  return clone(db.workLines.filter((l) => l.work_id === Number(workId)));
}

export function getWorksForEmployee(employeeName, from, to) {
  return clone(
    db.works.filter(
      (w) =>
        dateInRange(w.date, from, to) &&
        (w.driver === employeeName ||
          w.binHandler_1 === employeeName ||
          w.binHandler_2 === employeeName ||
          w.binHandler_3 === employeeName ||
          w.supervisor === employeeName)
    )
  );
}

export function getTodayRouteClearance() {
  const today = todayStr();
  const works = db.works.filter((w) => w.date === today);
  const inProgress = works.filter((w) => w.status === '0').length;
  const completed = works.filter((w) => w.status !== '0').length;
  return { inProgress, completed };
}

export function getCollectionsForWork(workId) {
  return clone(db.collections.filter((c) => c.work_id === Number(workId)));
}

/* ---------- Inspections ---------- */
export function getInspectionsByDate(date) {
  return clone(db.inspections.filter((i) => i.inspection_date === date));
}

export function getInspectionsForEmployee(emp, from, to) {
  const name = emp.employee_name;
  const id = emp.id;
  return clone(
    db.inspections.filter(
      (i) =>
        dateInRange(i.inspection_date, from, to) &&
        (i.supervisor === name ||
          i.driver_name === name ||
          i.binHandler1_id === id ||
          i.binHandler2_id === id ||
          i.binHandler3_id === id)
    )
  );
}

export function getTodaySupervisorReport() {
  const today = todayStr();
  const list = db.inspections.filter((i) => i.inspection_date === today);
  return {
    pending: list.filter((i) => i.status === '0').length,
    completed: list.filter((i) => i.status !== '0').length,
  };
}

export function getEmployeeName(id) {
  const e = db.employees.find((x) => x.id === Number(id));
  return e ? e.employee_name : '-';
}

/* ---------- Segregation ---------- */
export function getSegStreams() {
  return clone(db.segStreams);
}

export function toggleSegStream(id, is_active) {
  const s = db.segStreams.find((x) => x.id === Number(id));
  if (!s) return null;
  s.is_active = is_active ? 1 : 0;
  return clone(s);
}

export function getCollections({ date, route, category } = {}) {
  let list = db.collections.slice();
  if (date) {
    list = list.filter((c) => calendarDateFromTs(c.collected_at) === date);
  }
  if (route && route !== 'All') {
    list = list.filter((c) => c.route_name === route);
  }
  if (category && category !== 'All') {
    list = list.filter((c) => c.category === category);
  }
  return clone(list);
}

export function getCollectionsReport({ from, to, route, category, type } = {}) {
  let list = db.collections.filter((c) => {
    const d = calendarDateFromTs(c.collected_at);
    return dateInRange(d, from, to);
  });
  if (route && route !== 'All') list = list.filter((c) => c.route_name === route);
  if (category && category !== 'All') list = list.filter((c) => c.category === category);
  if (type && type !== 'All') list = list.filter((c) => collectionType(c) === type);
  return clone(list);
}

export function getTodaySegregationSummary() {
  const today = todayStr();
  const cols = db.collections.filter((c) => calendarDateFromTs(c.collected_at) === today);
  const subtypes = Object.fromEntries(DRY_SUBTYPES.map((name) => [name, 0]));
  let wet = 0;
  cols.forEach((row) => {
    const kg = Number(row.weight_kg) || 0;
    if (collectionType(row) === WET_TYPE) wet += kg;
    else subtypes[collectionSubtype(row)] += kg;
  });
  const dry = DRY_SUBTYPES.reduce((sum, name) => sum + subtypes[name], 0);
  return { wet, dry, subtypes };
}

export function getHazardStore(showRemoved = false) {
  let list = clone(db.hazardStore);
  if (!showRemoved) list = list.filter((h) => !h.removed_on);
  return list.map((h) => {
    const days = wholeDaysBetween(h.stored_on);
    const daysLeft = Math.max(0, 90 - days);
    let status = 'Removed';
    if (!h.removed_on) status = days >= 90 ? 'Overdue' : 'In store';
    return { ...h, days_in_store: days, days_left: daysLeft, status };
  });
}

export function markHazardRemoved(id) {
  const h = db.hazardStore.find((x) => x.id === Number(id));
  if (!h) return null;
  h.removed_on = todayStr();
  return clone(h);
}

export function getSegCategories() {
  return [
    'Solid Waste (4-Stream)',
    'Hazardous Industrial Waste',
    'E-Waste & Batteries',
    'Recyclable Industrial Scrap',
  ];
}

/* ---------- Complaint & Feedback portal ---------- */
export const FEEDBACK_QUESTIONS = [
  { key: 'q1', label: 'How satisfied are you with the overall quality of facility services?' },
  { key: 'q2', label: 'How would you rate the cleanliness and hygiene standards maintained?' },
  { key: 'q3', label: 'Is the staff well-trained and equipped to handle their responsibilities?' },
  { key: 'q4', label: 'How would you rate the overall cleanliness and hygiene in your area?' },
  { key: 'q5', label: 'Was the housekeeping staff approachable and responsive to requests?' },
  { key: 'q6', label: 'Was the washroom cleaned regularly?' },
];

export function getFormLocations() {
  return clone(db.formLocations);
}

export function getFormLocation(id) {
  return clone(db.formLocations.find((loc) => loc.id === Number(id)));
}

export function getComplaints() {
  return clone(db.complaints.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))));
}

export function getFeedbackEntries() {
  return clone(db.feedbackEntries.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))));
}

export function addComplaint(data) {
  const location = db.formLocations.find((loc) => loc.id === Number(data.locationId));
  const row = {
    id: nextId('complaint'),
    raisedBy: String(data.raisedBy || '').trim(),
    mobileNumber: String(data.mobileNumber || '').trim(),
    email: String(data.email || '').trim(),
    locationId: Number(data.locationId),
    locationName: location?.name || '',
    area: String(data.area || '').trim(),
    description: String(data.description || '').trim(),
    photoUrl: data.photoUrl || null,
    status: '0',
    createdAt: `${todayStr()} ${new Date().toTimeString().slice(0, 8)}`,
    completedAt: null,
  };
  db.complaints.unshift(row);
  return clone(row);
}

export function addFeedbackEntry(data) {
  const location = db.formLocations.find((loc) => loc.id === Number(data.locationId));
  const row = {
    id: nextId('feedback'),
    raisedBy: String(data.raisedBy || '').trim(),
    mobileNumber: String(data.mobileNumber || '').trim(),
    email: String(data.email || '').trim(),
    locationId: Number(data.locationId),
    locationName: location?.name || '',
    area: String(data.area || '').trim(),
    answers: { ...(data.answers || {}) },
    suggestions: String(data.suggestions || '').trim(),
    description: String(data.description || '').trim(),
    status: '0',
    createdAt: `${todayStr()} ${new Date().toTimeString().slice(0, 8)}`,
    completedAt: null,
  };
  db.feedbackEntries.unshift(row);
  return clone(row);
}

export function markComplaintCompleted(id) {
  const row = db.complaints.find((item) => item.id === Number(id));
  if (!row) return null;
  row.status = '1';
  row.completedAt = `${todayStr()} ${new Date().toTimeString().slice(0, 8)}`;
  return clone(row);
}

export function markFeedbackCompleted(id) {
  const row = db.feedbackEntries.find((item) => item.id === Number(id));
  if (!row) return null;
  row.status = '1';
  row.completedAt = `${todayStr()} ${new Date().toTimeString().slice(0, 8)}`;
  return clone(row);
}

export { todayStr, daysAgo };
