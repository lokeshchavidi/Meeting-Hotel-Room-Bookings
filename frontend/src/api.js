// Local: Vite proxies /api → localhost:8080
// Render: set VITE_API_BASE_URL=https://YOUR-API.onrender.com/api
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function getToken() {
  return localStorage.getItem('steins_token');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

export const roomsApi = {
  list: () => request('/rooms'),
  create: (room) => request('/rooms', { method: 'POST', body: JSON.stringify(room) }),
  update: (id, room) => request(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(room) }),
  remove: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),
};

export const bookingsApi = {
  create: (booking) => request('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
  mine: () => request('/bookings/mine'),
  byDate: (date) => request(`/bookings?date=${encodeURIComponent(date)}`),
  byBookedBy: (name) => request(`/bookings?bookedBy=${encodeURIComponent(name)}`),
  bookers: () => request('/bookings/bookers'),
  cancel: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
};

export const adminApi = {
  dashboard: () => request('/admin/dashboard'),
  bookings: (status) =>
    request(status ? `/admin/bookings?status=${encodeURIComponent(status)}` : '/admin/bookings'),
  updateStatus: (id, status) =>
    request(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getPaymentGateway: () => request('/admin/payment-gateway'),
  savePaymentGateway: (payload) =>
    request('/admin/payment-gateway', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const paymentsApi = {
  gatewayStatus: () => request('/payments/gateway-status'),
};
