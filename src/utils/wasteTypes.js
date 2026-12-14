export const WET_TYPE = 'Wet';
export const DRY_TYPE = 'Dry';
export const WET_SUBTYPE = 'Wet Waste';
export const DRY_SUBTYPES = ['Plastic', 'Cardboard', 'Thermocol', 'Other'];

export const WASTE_TYPE_ROWS = [
  { type: WET_TYPE, subtype: WET_SUBTYPE, color: '#10b981' },
  { type: DRY_TYPE, subtype: 'Plastic', color: '#3b82f6' },
  { type: DRY_TYPE, subtype: 'Cardboard', color: '#0284c7' },
  { type: DRY_TYPE, subtype: 'Thermocol', color: '#6366f1' },
  { type: DRY_TYPE, subtype: 'Other', color: '#64748b' },
];

export function collectionType(row) {
  if (row?.type === WET_TYPE || row?.type === DRY_TYPE) return row.type;
  if (row?.stream === WET_TYPE || row?.subtype === WET_SUBTYPE) return WET_TYPE;
  return DRY_TYPE;
}

export function collectionSubtype(row) {
  if (collectionType(row) === WET_TYPE) return WET_SUBTYPE;
  return DRY_SUBTYPES.includes(row?.subtype) ? row.subtype : 'Other';
}

export function typeLabel(type, subtype) {
  if (type === WET_TYPE) return `${WET_TYPE} → ${WET_SUBTYPE}`;
  if (type === DRY_TYPE && subtype) return `${DRY_TYPE} → ${subtype}`;
  return subtype || type || '—';
}
