import { apiRequest } from './client.js';

export function register(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: payload, token: null });
}

export function login(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: payload, token: null });
}

export function getMe() {
  return apiRequest('/auth/me');
}
