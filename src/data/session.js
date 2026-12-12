const ROLE_KEY = 'role';
const LOGIN_KEY = 'is_login';

export function getSession() {
  return {
    role: localStorage.getItem(ROLE_KEY),
    is_login: localStorage.getItem(LOGIN_KEY),
  };
}

export function isLoggedIn() {
  return localStorage.getItem(LOGIN_KEY) === '1';
}

export function isAdmin() {
  return localStorage.getItem(ROLE_KEY) === 'admin';
}

export function isClient() {
  return localStorage.getItem(ROLE_KEY) === 'client';
}

export function getLoginHeading() {
  return isAdmin() ? 'Admin Login' : 'GMR Login';
}

export function saveSession(role) {
  localStorage.setItem(ROLE_KEY, role);
  localStorage.setItem(LOGIN_KEY, '1');
}

export function clearSession() {
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(LOGIN_KEY);
}
