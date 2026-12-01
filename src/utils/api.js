const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'API request failed');
  }
  return data;
}

export const api = {
  studentSignup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  studentLogin: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogin: (payload) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify(payload) }),

  getMenu: () => request('/menu'),
  addMenu: (food) => request('/menu', { method: 'POST', body: JSON.stringify(food) }),
  updateMenu: (id, updates) =>
    request('/menu', { method: 'PUT', body: JSON.stringify({ id, ...updates }) }),
  deleteMenu: (id) => request(`/menu?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getCategories: () => request('/categories'),
  addCategory: (name) => request('/categories', { method: 'POST', body: JSON.stringify({ name }) }),
  deleteCategory: (id) => request(`/categories?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getOrders: () => request('/orders'),
  createOrder: (order, payment) =>
    request('/orders', { method: 'POST', body: JSON.stringify({ order, payment }) }),
  updateOrder: (payload) =>
    request('/orders', { method: 'PATCH', body: JSON.stringify(payload) }),

  getPayments: () => request('/payments'),

  getSettings: () => request('/settings'),
  updateSettings: (updates) =>
    request('/settings', { method: 'PUT', body: JSON.stringify(updates) }),
};
