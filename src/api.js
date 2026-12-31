const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://10.0.2.2:3000';

export function apiUrl(path) {
  return `${API_BASE_URL.replace(/\/$/, '')}${path}`;
}
