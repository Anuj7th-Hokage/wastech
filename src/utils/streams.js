export const STREAM_COLORS = {
  Wet: '#10b981',
  Dry: '#3b82f6',
  Sanitary: '#ef4444',
  'Special Care': '#eab308',
  Hazardous: '#f97316',
  'E-Waste': '#8b5cf6',
  Scrap: '#64748b',
};

export const STREAM_ORDER = [
  'Wet',
  'Dry',
  'Sanitary',
  'Special Care',
  'Hazardous',
  'E-Waste',
  'Scrap',
];

export const BIN_TYPES = ['120 L', '240 L', '660 L', '1100 L', '3000 L', '5000 L'];

export const DESIGNATIONS = [
  'Supervisor',
  'Bin Handlers',
  'Driver',
  'PTB Attendant',
  'Technician',
  'Manager',
  'Helper',
  'Electrician',
];

export const ATTENDANCE_CHART_ROLES = [
  { key: 'Supervisor', label: 'Supervisor', color: '#ef4444' },
  { key: 'Bin Handlers', label: 'Bin Handler', color: '#3b82f6' },
  { key: 'Driver', label: 'Driver', color: '#8b5cf6' },
  { key: 'PTB Attendant', label: 'PTB Attendant', color: '#eab308' },
  { key: 'Manager', label: 'Manager', color: '#10b981' },
  { key: 'Helper', label: 'Helper', color: '#f97316' },
  { key: 'Technician', label: 'Technician', color: '#6366f1' },
  { key: 'Electrician', label: 'Electrician', color: '#ec4899' },
];

export const PRESENT_DESIGNATIONS = ['Driver', 'Supervisor', 'Bin Handlers', 'PTB Attendant'];
