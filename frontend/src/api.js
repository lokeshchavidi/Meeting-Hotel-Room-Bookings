const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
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

export const roomsApi = {
  list: () => request('/rooms'),
  create: (room) => request('/rooms', { method: 'POST', body: JSON.stringify(room) }),
  update: (id, room) => request(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(room) }),
  remove: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),
};

export const bookingsApi = {
  create: (booking) => request('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
  byDate: (date) => request(`/bookings?date=${encodeURIComponent(date)}`),
  byBookedBy: (name) => request(`/bookings?bookedBy=${encodeURIComponent(name)}`),
  bookers: () => request('/bookings/bookers'),
  cancel: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
};
