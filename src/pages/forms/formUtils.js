import { getFormLocation, getFormLocations } from '../../data/api';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MOBILE_RE = /^[6-9]\d{9}$/;

export function readLocationId(search) {
  const raw = new URLSearchParams(search).get('locationId');
  const id = Number(raw);
  if (Number.isFinite(id) && getFormLocation(id)) return id;
  return getFormLocations()[0]?.id ?? null;
}

export function locationQuery(locationId) {
  return locationId ? `?locationId=${locationId}` : '';
}

export function validateContact({ raisedBy, email, mobileNumber, mobileRequired = false }) {
  const errors = {};
  if (!String(raisedBy || '').trim()) errors.raisedBy = 'Please enter your name.';
  if (!EMAIL_RE.test(String(email || '').trim())) errors.email = 'Enter a valid email address.';
  const mobile = String(mobileNumber || '').trim();
  if (mobileRequired && !MOBILE_RE.test(mobile)) {
    errors.mobileNumber = 'Enter a valid 10-digit mobile number.';
  } else if (mobile && !MOBILE_RE.test(mobile)) {
    errors.mobileNumber = 'Enter a valid 10-digit mobile number.';
  }
  return errors;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read photo'));
    reader.readAsDataURL(file);
  });
}
