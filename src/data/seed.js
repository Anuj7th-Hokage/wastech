import { todayStr, daysAgo } from '../utils/dates';
import { getDemoRouteSamples } from './demoFleet';

const today = todayStr();
const yesterday = daysAgo(1);
const d10 = daysAgo(10);
const d100 = daysAgo(100);

/** Alternate IMEIs used by dashboard tiles → canonical vehicle IMEI */
export const IMEI_ALIASES = {
  '869727074978998': '355172102722145',
  '869727074978980': '355172102719810',
  '869727074978873': '863014538872996',
  '355172102722145': '355172102722145',
  '355172102719810': '355172102719810',
  '863014538872996': '863014538872996',
};

export const USERS = [
  { username: 'admin', password: 'admin123', designation: 'Admin' },
  { username: 'client', password: 'client123', designation: 'Client' },
  { username: 'driver1', password: 'driver123', designation: 'Driver' },
];

export function createSeed() {
  const bins = [
    { id: 1, bin_no: 'BIN-W-001', bin_type: '120 L', details: 'T1 Canteen', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '1', stream: 'Wet' },
    { id: 2, bin_no: 'BIN-D-002', bin_type: '240 L', details: 'Main Entrance', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Dry' },
    { id: 3, bin_no: 'BIN-S-003', bin_type: '120 L', details: 'Staff Canteen', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Offline', bin_sensor: '1', stream: 'Sanitary' },
    { id: 4, bin_no: 'BIN-SC-004', bin_type: '660 L', details: 'Vehicle Service Area', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '1', stream: 'Special Care' },
    { id: 5, bin_no: 'BIN-H-005', bin_type: '1100 L', details: 'Cargo Warehouse', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Hazardous' },
    { id: 6, bin_no: 'BIN-E-006', bin_type: '240 L', details: 'Loading Bay', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Offline', bin_sensor: '1', stream: 'E-Waste' },
    { id: 7, bin_no: 'BIN-R-007', bin_type: '3000 L', details: 'Waste Yard', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '1', stream: 'Scrap' },
    { id: 8, bin_no: 'BIN-W-008', bin_type: '5000 L', details: 'Security Gate', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Wet' },
    { id: 9, bin_no: 'BIN-D-009', bin_type: '1100 L', details: 'Cargo Office', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Offline', bin_sensor: '0', stream: 'Dry' },
    { id: 10, bin_no: 'BIN-S-010', bin_type: '660 L', details: 'Staff Residential Block A', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '0', stream: 'Sanitary' },
    { id: 11, bin_no: 'BIN-H-011', bin_type: '120 L', details: 'Central Garden', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '0', stream: 'Hazardous' },
    { id: 12, bin_no: 'BIN-SC-012', bin_type: '240 L', details: 'Maintenance Workshop', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '0', stream: 'Special Care' },
    { id: 13, bin_no: 'BIN-D-013', bin_type: '240 L', details: 'Passenger Waiting Area', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Dry' },
    { id: 14, bin_no: 'BIN-S-014', bin_type: '120 L', details: 'Staff Parking Area', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Sanitary' },
    { id: 15, bin_no: 'BIN-D-015', bin_type: '660 L', details: 'Security Camp', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Empty', bin_sensor: '1', stream: 'Dry' },
    { id: 16, bin_no: 'BIN-R-016', bin_type: '1100 L', details: 'Waste Management Office', qrcode: 'WASTECH-BIN-QR', sensor_status: 'Filled', bin_sensor: '0', stream: 'Scrap' },
  ];

  const binAlerts = [
    { id: 1, bin_id: 1, date: today, time: '08:15:00', complete_time: null, employee_name: null },
    { id: 2, bin_id: 1, date: today, time: '06:30:00', complete_time: '07:05:00', employee_name: 'Ravi Kumar' },
    { id: 3, bin_id: 2, date: yesterday, time: '14:20:00', complete_time: '14:55:00', employee_name: 'Suresh Patel' },
    { id: 4, bin_id: 4, date: today, time: '10:00:00', complete_time: null, employee_name: null },
  ];

  const employees = [
    { id: 1, employee_id: 'EMP001', employee_name: 'Ravi Kumar', designation: 'Supervisor', mobile_no: '9876543210', username: 'ravi', password: 'ravi123', detail: 'Shift lead T1', attachment: null },
    { id: 2, employee_id: 'EMP002', employee_name: 'Suresh Patel', designation: 'Bin Handlers', mobile_no: '9876543211', username: 'suresh', password: 'suresh123', detail: '', attachment: 'id_suresh.pdf' },
    { id: 3, employee_id: 'EMP003', employee_name: 'Anil Reddy', designation: 'Driver', mobile_no: '9876543212', username: 'anil', password: 'anil123', detail: 'Compactor driver', attachment: null },
    { id: 4, employee_id: 'EMP004', employee_name: 'Priya Sharma', designation: 'PTB Attendant', mobile_no: '9876543213', username: 'priya', password: 'priya123', detail: '', attachment: null },
    { id: 5, employee_id: 'EMP005', employee_name: 'Vikram Singh', designation: 'Technician', mobile_no: '9876543214', username: 'vikram', password: 'vikram123', detail: 'Sensor tech', attachment: null },
    { id: 6, employee_id: 'EMP006', employee_name: 'Meena Iyer', designation: 'Manager', mobile_no: '9876543215', username: 'meena', password: 'meena123', detail: 'Ops manager', attachment: null },
    { id: 7, employee_id: 'EMP007', employee_name: 'Kiran Das', designation: 'Helper', mobile_no: '9876543216', username: 'kiran', password: 'kiran123', detail: '', attachment: null },
    { id: 8, employee_id: 'EMP008', employee_name: 'Farhan Ali', designation: 'Electrician', mobile_no: '9876543217', username: 'farhan', password: 'farhan123', detail: '', attachment: null },
    { id: 9, employee_id: 'EMP009', employee_name: 'Lakshmi Devi', designation: 'Bin Handlers', mobile_no: '9876543218', username: 'lakshmi', password: 'lakshmi123', detail: '', attachment: null },
    { id: 10, employee_id: 'EMP010', employee_name: 'Mohammed Irfan', designation: 'Bin Handlers', mobile_no: '9876543219', username: 'irfan', password: 'irfan123', detail: '', attachment: null },
  ];

  // Attendance: today all three shifts + current month rows for muster
  const attendance = [
    // Shift 1 today
    { id: 1, employee_id: 1, employee_name: 'Ravi Kumar', designation: 'Supervisor', date: today, time_in: '07:15:00', time_out: '14:00:00', created_date: today, day: weekdayOf(today) },
    { id: 2, employee_id: 2, employee_name: 'Suresh Patel', designation: 'Bin Handlers', date: today, time_in: '07:20:00', time_out: '14:00:00', created_date: today, day: weekdayOf(today) },
    { id: 3, employee_id: 3, employee_name: 'Anil Reddy', designation: 'Driver', date: today, time_in: '07:10:00', time_out: '14:00:00', created_date: today, day: weekdayOf(today) },
    { id: 4, employee_id: 4, employee_name: 'Priya Sharma', designation: 'PTB Attendant', date: today, time_in: '07:30:00', time_out: '14:00:00', created_date: today, day: weekdayOf(today) },
    { id: 5, employee_id: 6, employee_name: 'Meena Iyer', designation: 'Manager', date: today, time_in: '08:00:00', time_out: '14:00:00', created_date: today, day: weekdayOf(today) },
    // Shift 2 today
    { id: 6, employee_id: 1, employee_name: 'Ravi Kumar', designation: 'Supervisor', date: today, time_in: '14:05:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    { id: 7, employee_id: 9, employee_name: 'Lakshmi Devi', designation: 'Bin Handlers', date: today, time_in: '14:10:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    { id: 8, employee_id: 3, employee_name: 'Anil Reddy', designation: 'Driver', date: today, time_in: '14:00:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    { id: 9, employee_id: 4, employee_name: 'Priya Sharma', designation: 'PTB Attendant', date: today, time_in: '14:15:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    { id: 10, employee_id: 5, employee_name: 'Vikram Singh', designation: 'Technician', date: today, time_in: '14:30:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    { id: 11, employee_id: 7, employee_name: 'Kiran Das', designation: 'Helper', date: today, time_in: '15:00:00', time_out: '21:00:00', created_date: today, day: weekdayOf(today) },
    // Shift 3 today
    { id: 12, employee_id: 1, employee_name: 'Ravi Kumar', designation: 'Supervisor', date: today, time_in: '21:10:00', time_out: '06:00:00', created_date: today, day: weekdayOf(today) },
    { id: 13, employee_id: 10, employee_name: 'Mohammed Irfan', designation: 'Bin Handlers', date: today, time_in: '21:15:00', time_out: '06:00:00', created_date: today, day: weekdayOf(today) },
    { id: 14, employee_id: 3, employee_name: 'Anil Reddy', designation: 'Driver', date: today, time_in: '21:05:00', time_out: '06:00:00', created_date: today, day: weekdayOf(today) },
    { id: 15, employee_id: 4, employee_name: 'Priya Sharma', designation: 'PTB Attendant', date: today, time_in: '21:20:00', time_out: '06:00:00', created_date: today, day: weekdayOf(today) },
    { id: 16, employee_id: 8, employee_name: 'Farhan Ali', designation: 'Electrician', date: today, time_in: '22:00:00', time_out: '06:00:00', created_date: today, day: weekdayOf(today) },
  ];

  // Extra attendance in current month for muster
  let attId = 17;
  for (let i = 2; i <= 8; i++) {
    const d = daysAgo(i);
    if (!d.startsWith(today.slice(0, 7))) continue;
    attendance.push({
      id: attId++,
      employee_id: 2,
      employee_name: 'Suresh Patel',
      designation: 'Bin Handlers',
      date: d,
      time_in: '07:25:00',
      time_out: '14:00:00',
      created_date: d,
      day: weekdayOf(d),
    });
    attendance.push({
      id: attId++,
      employee_id: 3,
      employee_name: 'Anil Reddy',
      designation: 'Driver',
      date: d,
      time_in: '14:05:00',
      time_out: '21:00:00',
      created_date: d,
      day: weekdayOf(d),
    });
  }

  const vehicles = [
    { id: 1, vehicle_no: 'TS 07 UA 1001', vehicle_name: 'Utility Van', details: 'Spare', attachment: null, imei: null },
    { id: 2, vehicle_no: 'TS 07 UL 2859', vehicle_name: 'Compactor 1', details: 'Primary wet route', attachment: 'rc_2859.pdf', imei: '355172102722145' },
    { id: 3, vehicle_no: 'TS 07 UL 3479', vehicle_name: 'Compactor 2', details: 'Dry & cargo', attachment: null, imei: '355172102719810' },
    { id: 4, vehicle_no: 'TS 07 UB 2200', vehicle_name: 'Pickup', details: 'Internal', attachment: null, imei: null },
    { id: 5, vehicle_no: 'TS 07 UM 3855', vehicle_name: 'Tipper 1', details: 'Scrap haul', attachment: 'rc_3855.pdf', imei: '863014538872996' },
  ];

  const gpsPoints = buildGpsPoints(today, yesterday);

  const routes = [
    { id: 1, route_name: 'Terminal Loop A' },
    { id: 2, route_name: 'Cargo & Apron' },
    { id: 3, route_name: 'Waste Yard Circuit' },
  ];

  const routeStops = [
    { id: 1, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'T1 Canteen', bin_id: 1, start_time: '07:00', end_time: '07:20' },
    { id: 2, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'Main Entrance', bin_id: 2, start_time: '07:20', end_time: '07:40' },
    { id: 3, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'Staff Canteen', bin_id: 3, start_time: '07:40', end_time: '08:00' },
    { id: 4, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'Security Gate', bin_id: 8, start_time: '08:00', end_time: '08:20' },
    { id: 5, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'Passenger Waiting Area', bin_id: 13, start_time: '08:20', end_time: '08:40' },
    { id: 6, route_name: 'Terminal Loop A', area: 'Terminal', bin_location: 'Staff Parking Area', bin_id: 14, start_time: '08:40', end_time: '09:00' },
    { id: 7, route_name: 'Cargo & Apron', area: 'Cargo', bin_location: 'Cargo Office', bin_id: 9, start_time: '09:00', end_time: '09:20' },
    { id: 8, route_name: 'Cargo & Apron', area: 'Cargo', bin_location: 'Vehicle Service Area', bin_id: 4, start_time: '09:20', end_time: '09:40' },
    { id: 9, route_name: 'Cargo & Apron', area: 'Cargo', bin_location: 'Cargo Warehouse', bin_id: 5, start_time: '09:40', end_time: '10:00' },
    { id: 10, route_name: 'Cargo & Apron', area: 'Cargo', bin_location: 'Loading Bay', bin_id: 6, start_time: '10:00', end_time: '10:20' },
    { id: 11, route_name: 'Cargo & Apron', area: 'Cargo', bin_location: 'Security Camp', bin_id: 15, start_time: '10:20', end_time: '10:40' },
    { id: 12, route_name: 'Waste Yard Circuit', area: 'Yard', bin_location: 'Waste Yard', bin_id: 7, start_time: '11:00', end_time: '11:20' },
    { id: 13, route_name: 'Waste Yard Circuit', area: 'Yard', bin_location: 'Maintenance Workshop', bin_id: 12, start_time: '11:20', end_time: '11:40' },
    { id: 14, route_name: 'Waste Yard Circuit', area: 'Yard', bin_location: 'Staff Residential Block A', bin_id: 10, start_time: '11:40', end_time: '12:00' },
    { id: 15, route_name: 'Waste Yard Circuit', area: 'Yard', bin_location: 'Central Garden', bin_id: 11, start_time: '12:00', end_time: '12:20' },
    { id: 16, route_name: 'Waste Yard Circuit', area: 'Yard', bin_location: 'Waste Management Office', bin_id: 16, start_time: '12:20', end_time: '12:40' },
  ];

  const works = [
    { id: 1, title: 'Morning Terminal Clearance', date: today, status: '1', route: 'Terminal Loop A', driver: 'Anil Reddy', binHandler_1: 'Suresh Patel', binHandler_2: 'Lakshmi Devi', binHandler_3: 'Mohammed Irfan', supervisor: 'Ravi Kumar' },
    { id: 2, title: 'Cargo Midday Run', date: today, status: '0', route: 'Cargo & Apron', driver: 'Anil Reddy', binHandler_1: 'Suresh Patel', binHandler_2: 'Lakshmi Devi', binHandler_3: 'Mohammed Irfan', supervisor: 'Ravi Kumar' },
    { id: 3, title: 'Yard Afternoon Sweep', date: today, status: '1', route: 'Waste Yard Circuit', driver: 'Anil Reddy', binHandler_1: 'Suresh Patel', binHandler_2: 'Lakshmi Devi', binHandler_3: 'Mohammed Irfan', supervisor: 'Ravi Kumar' },
    { id: 4, title: 'Evening Terminal Top-up', date: today, status: '0', route: 'Terminal Loop A', driver: 'Anil Reddy', binHandler_1: 'Suresh Patel', binHandler_2: 'Lakshmi Devi', binHandler_3: 'Mohammed Irfan', supervisor: 'Ravi Kumar' },
    { id: 5, title: 'Yesterday Yard Close', date: yesterday, status: '1', route: 'Waste Yard Circuit', driver: 'Anil Reddy', binHandler_1: 'Suresh Patel', binHandler_2: 'Lakshmi Devi', binHandler_3: 'Mohammed Irfan', supervisor: 'Ravi Kumar' },
  ];

  const workLines = [
    // Work 1 - Terminal Loop A
    { id: 1, work_id: 1, bin_no: 'BIN-W-001', start_time: '07:00', end_time: '07:20', empty_time: '07:15' },
    { id: 2, work_id: 1, bin_no: 'BIN-D-002', start_time: '07:20', end_time: '07:40', empty_time: '07:50' },
    { id: 3, work_id: 1, bin_no: 'BIN-S-003', start_time: '07:40', end_time: '08:00', empty_time: null },
    { id: 4, work_id: 1, bin_no: 'BIN-W-008', start_time: '08:00', end_time: '08:20', empty_time: '08:10' },
    { id: 5, work_id: 1, bin_no: 'BIN-D-013', start_time: '08:20', end_time: '08:40', empty_time: '08:30' },
    { id: 6, work_id: 1, bin_no: 'BIN-S-014', start_time: '08:40', end_time: '09:00', empty_time: '08:55' },
    // Work 2 - Cargo & Apron
    { id: 7, work_id: 2, bin_no: 'BIN-D-009', start_time: '09:00', end_time: '09:20', empty_time: '09:15' },
    { id: 8, work_id: 2, bin_no: 'BIN-SC-004', start_time: '09:20', end_time: '09:40', empty_time: null },
    { id: 9, work_id: 2, bin_no: 'BIN-H-005', start_time: '09:40', end_time: '10:00', empty_time: '10:10' },
    { id: 10, work_id: 2, bin_no: 'BIN-E-006', start_time: '10:00', end_time: '10:20', empty_time: '10:15' },
    { id: 11, work_id: 2, bin_no: 'BIN-D-015', start_time: '10:20', end_time: '10:40', empty_time: '10:30' },
    // Work 3 - Waste Yard Circuit
    { id: 12, work_id: 3, bin_no: 'BIN-R-007', start_time: '11:00', end_time: '11:20', empty_time: '11:15' },
    { id: 13, work_id: 3, bin_no: 'BIN-SC-012', start_time: '11:20', end_time: '11:40', empty_time: '11:35' },
    { id: 14, work_id: 3, bin_no: 'BIN-S-010', start_time: '11:40', end_time: '12:00', empty_time: '12:10' },
    { id: 15, work_id: 3, bin_no: 'BIN-H-011', start_time: '12:00', end_time: '12:20', empty_time: null },
    { id: 16, work_id: 3, bin_no: 'BIN-R-016', start_time: '12:20', end_time: '12:40', empty_time: '12:30' },
    // Work 4 - evening Terminal Loop A
    { id: 17, work_id: 4, bin_no: 'BIN-W-001', start_time: '16:00', end_time: '16:20', empty_time: '16:10' },
    { id: 18, work_id: 4, bin_no: 'BIN-D-002', start_time: '16:20', end_time: '16:40', empty_time: null },
    // Work 5 yesterday
    { id: 19, work_id: 5, bin_no: 'BIN-R-007', start_time: '11:00', end_time: '11:20', empty_time: '11:10' },
  ];

  const img = (n) => `https://placehold.co/600x400/png?text=${encodeURIComponent(n)}`;

  const inspections = [
    { id: 1, title: 'T1 Wet Bin Check', inspection_date: today, inspection_time: '08:00:00', complete_time: null, status: '0', supervisor: 'Ravi Kumar', driver_name: 'Anil Reddy', binHandler1_id: 2, binHandler2_id: 9, binHandler3_id: 10, bin_id: 1, attachment: img('Complaint-1'), proof_image_before: img('Before-1'), proof_image_complete: null },
    { id: 2, title: 'Cargo Dry Inspection', inspection_date: today, inspection_time: '09:30:00', complete_time: '10:15:00', status: '1', supervisor: 'Ravi Kumar', driver_name: 'Anil Reddy', binHandler1_id: 2, binHandler2_id: 9, binHandler3_id: 10, bin_id: 2, attachment: img('Complaint-2'), proof_image_before: img('Before-2'), proof_image_complete: img('After-2') },
    { id: 3, title: 'Hazard Yard Audit', inspection_date: today, inspection_time: '11:00:00', complete_time: null, status: '0', supervisor: 'Ravi Kumar', driver_name: 'Anil Reddy', binHandler1_id: 2, binHandler2_id: 9, binHandler3_id: 10, bin_id: 5, attachment: img('Complaint-3'), proof_image_before: img('Before-3'), proof_image_complete: null },
    { id: 4, title: 'Scrap Dock Review', inspection_date: today, inspection_time: '12:00:00', complete_time: '12:40:00', status: '1', supervisor: 'Ravi Kumar', driver_name: 'Anil Reddy', binHandler1_id: 2, binHandler2_id: 9, binHandler3_id: 10, bin_id: 7, attachment: img('Complaint-4'), proof_image_before: img('Before-4'), proof_image_complete: img('After-4') },
    { id: 5, title: 'Yesterday Sanitary', inspection_date: yesterday, inspection_time: '15:00:00', complete_time: '15:30:00', status: '1', supervisor: 'Ravi Kumar', driver_name: 'Anil Reddy', binHandler1_id: 2, binHandler2_id: 9, binHandler3_id: 10, bin_id: 3, attachment: img('Complaint-5'), proof_image_before: img('Before-5'), proof_image_complete: img('After-5') },
  ];

  const segStreams = [
    { id: 1, category: 'Solid Waste (4-Stream)', stream: 'Wet', color: '#10b981', examples: 'canteen food scraps', rule: 'Food waste, Liquid waste, Organic wet, Other wet', is_active: 1 },
    { id: 2, category: 'Solid Waste (4-Stream)', stream: 'Dry', color: '#3b82f6', examples: 'packaging, paper, plastics', rule: 'Plastic, Thermocol, Paper, Other dry', is_active: 1 },
    { id: 3, category: 'Solid Waste (4-Stream)', stream: 'Sanitary', color: '#ef4444', examples: 'washroom waste', rule: 'Sanitary pads, Diapers, Medical sanitary, Other sanitary', is_active: 1 },
    { id: 4, category: 'Solid Waste (4-Stream)', stream: 'Special Care', color: '#eab308', examples: 'bulbs, paint cans', rule: 'Isolation waste, Contaminated linen, Care packaging, Other special care', is_active: 1 },
    { id: 5, category: 'Hazardous Industrial Waste', stream: 'Used oil', color: '#f97316', examples: 'used lubricating oil', rule: 'Chemicals, Oils & solvents, Batteries, Other hazardous', is_active: 1 },
    { id: 6, category: 'Hazardous Industrial Waste', stream: 'Chemical sludge', color: '#f97316', examples: 'process sludge', rule: 'Chemicals, Oils & solvents, Batteries, Other hazardous', is_active: 1 },
    { id: 7, category: 'Hazardous Industrial Waste', stream: 'Oil-soaked rags', color: '#f97316', examples: 'workshop rags', rule: 'Chemicals, Oils & solvents, Batteries, Other hazardous', is_active: 1 },
    { id: 8, category: 'Hazardous Industrial Waste', stream: 'Spent solvents', color: '#f97316', examples: 'cleaning solvents', rule: 'Chemicals, Oils & solvents, Batteries, Other hazardous', is_active: 1 },
    { id: 9, category: 'Hazardous Industrial Waste', stream: 'ETP sludge', color: '#f97316', examples: 'treatment plant sludge', rule: 'Chemicals, Oils & solvents, Batteries, Other hazardous', is_active: 1 },
    { id: 10, category: 'E-Waste & Batteries', stream: 'IT hardware', color: '#8b5cf6', examples: 'laptops, monitors', rule: 'Cables, Circuit boards, Gadgets, Other e-waste', is_active: 1 },
    { id: 11, category: 'E-Waste & Batteries', stream: 'Circuit boards', color: '#8b5cf6', examples: 'PCBs', rule: 'Cables, Circuit boards, Gadgets, Other e-waste', is_active: 1 },
    { id: 12, category: 'E-Waste & Batteries', stream: 'UPS batteries', color: '#8b5cf6', examples: 'lead-acid UPS', rule: 'Cables, Circuit boards, Gadgets, Other e-waste', is_active: 1 },
    { id: 13, category: 'E-Waste & Batteries', stream: 'Fluorescent lamps', color: '#8b5cf6', examples: 'tube lights', rule: 'Cables, Circuit boards, Gadgets, Other e-waste', is_active: 1 },
    { id: 14, category: 'Recyclable Industrial Scrap', stream: 'Metal', color: '#64748b', examples: 'steel offcuts', rule: 'Metal, Clean cardboard, Wooden pallets, Clean plastic', is_active: 1 },
    { id: 15, category: 'Recyclable Industrial Scrap', stream: 'Clean cardboard', color: '#64748b', examples: 'carton boxes', rule: 'Metal, Clean cardboard, Wooden pallets, Clean plastic', is_active: 1 },
    { id: 16, category: 'Recyclable Industrial Scrap', stream: 'Wooden pallets', color: '#64748b', examples: 'shipping pallets', rule: 'Metal, Clean cardboard, Wooden pallets, Clean plastic', is_active: 1 },
    { id: 17, category: 'Recyclable Industrial Scrap', stream: 'Clean plastic', color: '#64748b', examples: 'HDPE drums', rule: 'Metal, Clean cardboard, Wooden pallets, Clean plastic', is_active: 1 },
  ];

  // Each collection is wet, or a dry subtype: plastic, cardboard, thermocol, other.
  const collections = [
    { id: 1, collected_at: `${today} 08:30:00`, employee_name: 'Suresh Patel', route_name: 'Terminal Loop A', bin_no: 'BIN-W-001', category: 'Wet', type: 'Wet', subtype: 'Wet Waste', stream: 'Wet', weight_kg: 42.5, result: 'Pass', work_id: 1 },
    { id: 2, collected_at: `${today} 08:45:00`, employee_name: 'Lakshmi Devi', route_name: 'Terminal Loop A', bin_no: 'BIN-D-002', category: 'Dry', type: 'Dry', subtype: 'Plastic', stream: 'Dry', weight_kg: 31.2, result: 'Pass', work_id: 1 },
    { id: 3, collected_at: `${today} 09:10:00`, employee_name: 'Mohammed Irfan', route_name: 'Terminal Loop A', bin_no: 'BIN-S-003', category: 'Dry', type: 'Dry', subtype: 'Cardboard', stream: 'Dry', weight_kg: 8.4, result: 'Pass', work_id: 1 },
    { id: 4, collected_at: `${today} 10:00:00`, employee_name: 'Suresh Patel', route_name: 'Cargo & Apron', bin_no: 'BIN-SC-004', category: 'Dry', type: 'Dry', subtype: 'Thermocol', stream: 'Dry', weight_kg: 5.1, result: 'Pass', work_id: 2 },
    { id: 5, collected_at: `${today} 11:20:00`, employee_name: 'Lakshmi Devi', route_name: 'Waste Yard Circuit', bin_no: 'BIN-E-006', category: 'Dry', type: 'Dry', subtype: 'Other', stream: 'Dry', weight_kg: 12.0, result: 'Pass', work_id: 3 },
    { id: 6, collected_at: `${today} 11:45:00`, employee_name: 'Mohammed Irfan', route_name: 'Waste Yard Circuit', bin_no: 'BIN-R-007', category: 'Dry', type: 'Dry', subtype: 'Cardboard', stream: 'Dry', weight_kg: 55.0, result: 'Pass', work_id: 3 },
    { id: 7, collected_at: `${today} 12:10:00`, employee_name: 'Suresh Patel', route_name: 'Waste Yard Circuit', bin_no: 'BIN-H-005', category: 'Dry', type: 'Dry', subtype: 'Other', stream: 'Dry', weight_kg: 18.0, result: 'Pass', work_id: 3 },
    { id: 8, collected_at: `${today} 12:30:00`, employee_name: 'Lakshmi Devi', route_name: 'Cargo & Apron', bin_no: 'BIN-D-009', category: 'Dry', type: 'Dry', subtype: 'Thermocol', stream: 'Dry', weight_kg: 9.8, result: 'Fail', work_id: 2 },
    { id: 9, collected_at: `${yesterday} 09:00:00`, employee_name: 'Suresh Patel', route_name: 'Terminal Loop A', bin_no: 'BIN-W-001', category: 'Wet', type: 'Wet', subtype: 'Wet Waste', stream: 'Wet', weight_kg: 38.0, result: 'Pass', work_id: null },
    { id: 10, collected_at: `${yesterday} 10:00:00`, employee_name: 'Lakshmi Devi', route_name: 'Cargo & Apron', bin_no: 'BIN-D-002', category: 'Dry', type: 'Dry', subtype: 'Plastic', stream: 'Dry', weight_kg: 22.5, result: 'Pass', work_id: null },
    { id: 11, collected_at: `${yesterday} 14:00:00`, employee_name: 'Mohammed Irfan', route_name: 'Waste Yard Circuit', bin_no: 'BIN-R-007', category: 'Dry', type: 'Dry', subtype: 'Cardboard', stream: 'Dry', weight_kg: 15.0, result: 'Pass', work_id: 5 },
    ...monthHistory(12),
  ];

  const hazardStore = [
    { id: 1, item: 'Used oil drums', container_label: 'HZ-OIL-01', stored_on: d10, removed_on: null },
    { id: 2, item: 'Chemical sludge bags', container_label: 'HZ-SLD-02', stored_on: d100, removed_on: null },
    { id: 3, item: 'Spent solvents', container_label: 'HZ-SOL-03', stored_on: daysAgo(40), removed_on: daysAgo(5) },
  ];

  const formLocations = [
    {
      id: 1,
      name: 'Terminal 1',
      areas: [
        'Arrival hall',
        'Departure hall',
        'Male washroom – Ground',
        'Female washroom – Ground',
        'Food court',
        'Parking',
        'Other',
      ],
    },
    {
      id: 2,
      name: 'Terminal 2',
      areas: [
        'Check-in area',
        'Security queue',
        'Male washroom – First floor',
        'Female washroom – First floor',
        'Boarding gates',
        'Parking',
        'Other',
      ],
    },
    {
      id: 3,
      name: 'Cargo & Apron',
      areas: [
        'Cargo dock',
        'Apron road',
        'Staff washroom',
        'Packing bay',
        'Other',
      ],
    },
    {
      id: 4,
      name: 'Waste Yard',
      areas: [
        'Wet waste bay',
        'Dry waste bay',
        'Hazardous store',
        'Scrap yard',
        'Other',
      ],
    },
  ];

  const complaints = [
    {
      id: 1,
      raisedBy: 'Neha Kulkarni',
      mobileNumber: '9876501234',
      email: 'neha.k@example.com',
      locationId: 1,
      locationName: 'Terminal 1',
      area: 'Male washroom – Ground',
      description: 'Wet floor near the entrance and overflowing sanitary bin.',
      photoUrl: img('Washroom-complaint'),
      status: '0',
      createdAt: `${today} 09:12:00`,
      completedAt: null,
    },
    {
      id: 2,
      raisedBy: 'Amit Joshi',
      mobileNumber: '9123456780',
      email: 'amit.j@example.com',
      locationId: 3,
      locationName: 'Cargo & Apron',
      area: 'Cargo dock',
      description: 'Dry waste spilled near BIN-D-009 after morning collection.',
      photoUrl: img('Cargo-spill'),
      status: '1',
      createdAt: `${today} 07:40:00`,
      completedAt: `${today} 08:25:00`,
    },
    {
      id: 3,
      raisedBy: 'Sara Fernandes',
      mobileNumber: '',
      email: 'sara.f@example.com',
      locationId: 2,
      locationName: 'Terminal 2',
      area: 'Food court',
      description: 'Food court wet bin is filled and smells strongly.',
      photoUrl: img('Foodcourt-bin'),
      status: '0',
      createdAt: `${yesterday} 16:05:00`,
      completedAt: null,
    },
  ];

  const feedbackEntries = [
    {
      id: 1,
      raisedBy: 'Rohan Mehta',
      mobileNumber: '9988776655',
      email: 'rohan.m@example.com',
      locationId: 1,
      locationName: 'Terminal 1',
      area: 'Arrival hall',
      answers: {
        q1: 'Happy',
        q2: 'Neutral',
        q3: 'Happy',
        q4: 'Happy',
        q5: 'Neutral',
        q6: 'Happy',
      },
      suggestions: 'Add more wet bins near the arrivals exit.',
      description: 'Overall clean, but bins fill up quickly in the evening.',
      status: '1',
      createdAt: `${today} 10:20:00`,
      completedAt: `${today} 11:00:00`,
    },
    {
      id: 2,
      raisedBy: 'Priya Nair',
      mobileNumber: '9811122233',
      email: 'priya.n@example.com',
      locationId: 4,
      locationName: 'Waste Yard',
      area: 'Hazardous store',
      answers: {
        q1: 'Unhappy',
        q2: 'Unhappy',
        q3: 'Neutral',
        q4: 'Unhappy',
        q5: 'Neutral',
        q6: 'Neutral',
      },
      suggestions: 'Improve labeling and keep walkways clear around hazardous drums.',
      description: 'Yard feels cluttered after the last delivery.',
      status: '0',
      createdAt: `${today} 08:55:00`,
      completedAt: null,
    },
  ];

  return {
    bins,
    binAlerts,
    employees,
    attendance,
    vehicles,
    gpsPoints,
    routes,
    routeStops,
    works,
    workLines,
    inspections,
    segStreams,
    collections,
    hazardStore,
    formLocations,
    complaints,
    feedbackEntries,
    counters: {
      bin: 16,
      binAlert: 4,
      employee: 10,
      attendance: attId - 1,
      vehicle: 5,
      gps: gpsPoints.length,
      route: 3,
      routeStop: 16,
      work: 5,
      workLine: 19,
      inspection: 5,
      segStream: 17,
      collection: collections.length,
      hazard: 3,
      complaint: 3,
      feedback: 2,
    },
  };
}

function monthHistory(startId) {
  const pattern = [
    { type: 'Wet', subtype: 'Wet Waste', stream: 'Wet', category: 'Wet', base: 34, bin_no: 'BIN-W-001', route_name: 'Terminal Loop A', hour: '08:15:00' },
    { type: 'Dry', subtype: 'Plastic', stream: 'Dry', category: 'Dry', base: 24, bin_no: 'BIN-D-002', route_name: 'Terminal Loop A', hour: '09:05:00' },
    { type: 'Dry', subtype: 'Cardboard', stream: 'Dry', category: 'Dry', base: 16, bin_no: 'BIN-D-013', route_name: 'Terminal Loop A', hour: '10:20:00' },
    { type: 'Dry', subtype: 'Thermocol', stream: 'Dry', category: 'Dry', base: 7, bin_no: 'BIN-SC-004', route_name: 'Cargo & Apron', hour: '11:10:00' },
    { type: 'Dry', subtype: 'Other', stream: 'Dry', category: 'Dry', base: 12, bin_no: 'BIN-R-007', route_name: 'Waste Yard Circuit', hour: '14:25:00' },
  ];
  const names = ['Suresh Patel', 'Lakshmi Devi', 'Mohammed Irfan'];
  const rows = [];
  let id = startId;
  for (let dayOffset = 2; dayOffset <= 40; dayOffset += 1) {
    const day = daysAgo(dayOffset);
    pattern.forEach((item, index) => {
      const wave = 0.72 + ((dayOffset * 3 + index * 5) % 8) / 10;
      rows.push({
        id: id++,
        collected_at: `${day} ${item.hour}`,
        employee_name: names[(dayOffset + index) % names.length],
        route_name: item.route_name,
        bin_no: item.bin_no,
        category: item.category,
        type: item.type,
        subtype: item.subtype,
        stream: item.stream,
        weight_kg: Math.round(item.base * wave * 10) / 10,
        result: (dayOffset + index) % 13 === 0 ? 'Fail' : 'Pass',
        work_id: null,
      });
    });
  }
  return rows;
}

function weekdayOf(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

function buildGpsPoints(today, yesterday) {
  const vehicles = [
    {
      id: 2,
      imei: '355172102722145',
      live: { speed: 22, battery: 87, ignition: 'True', status: 'online', ignChange: `${today}T06:40:00` },
    },
    {
      id: 3,
      imei: '355172102719810',
      live: { speed: 32, battery: 64, ignition: 'True', status: 'online', ignChange: `${today}T08:15:00` },
    },
    {
      id: 5,
      imei: '863014538872996',
      live: { speed: 26, battery: 91, ignition: 'True', status: 'online', ignChange: `${today}T07:05:00` },
    },
  ];

  const points = [];
  let id = 1;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const historyEnd = Math.max(0, nowMinutes - 5);
  const historyStart = Math.min(7 * 60 + 10, Math.max(0, historyEnd - 9 * 5));
  const historyMinutes = Array.from({ length: 10 }, (_, index) => (
    Math.round(historyStart + ((historyEnd - historyStart) * index) / 9)
  ));
  const timeFromMinutes = (minutes) => (
    `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  );

  vehicles.forEach((v) => {
    // GPS history sits on that vehicle's dedicated road circuit.
    const samples = getDemoRouteSamples(v.id, 10);
    const liveSample = samples.at(-1) || samples[0];
    const liveTime = `${today}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
    points.push({
      id: id++,
      imei: v.imei,
      Latitude: liveSample.position[0],
      longitude: liveSample.position[1],
      address: liveSample.address,
      LocationTime: liveTime,
      IsIgnitionOn: v.live.ignition,
      Speed: v.live.speed,
      DeviceStatus: v.live.status,
      BatteryPercent: v.live.battery,
      IgnitionChangeTime: v.live.ignChange,
    });

    samples.forEach((sample, i) => {
      const historyTime = timeFromMinutes(historyMinutes[i] ?? historyEnd);
      points.push({
        id: id++,
        imei: v.imei,
        Latitude: sample.position[0],
        longitude: sample.position[1],
        address: sample.address,
        LocationTime: `${today}T${historyTime}:00`,
        IsIgnitionOn: i % 3 === 0 ? 'False' : 'True',
        Speed: i % 3 === 0 ? 0 : 12 + i * 2,
        DeviceStatus: 'online',
        BatteryPercent: 95 - i,
        IgnitionChangeTime: `${today}T${historyTime}:00`,
      });
    });

    for (let i = 0; i < 3; i++) {
      const sample = samples[i] || liveSample;
      points.push({
        id: id++,
        imei: v.imei,
        Latitude: sample.position[0],
        longitude: sample.position[1],
        address: sample.address,
        LocationTime: `${yesterday}T${String(9 + i * 2).padStart(2, '0')}:30:00`,
        IsIgnitionOn: i === 1 ? 'False' : 'True',
        Speed: i === 1 ? 0 : 15 + i,
        DeviceStatus: i === 2 ? 'offline' : 'online',
        BatteryPercent: 80 - i * 5,
        IgnitionChangeTime: `${yesterday}T${String(9 + i * 2).padStart(2, '0')}:00:00`,
      });
    }
  });

  return points;
}
