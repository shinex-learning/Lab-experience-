import axios from 'axios';

// Vercel can override this with NEXT_PUBLIC_API_URL. The production fallback
// keeps the deployed frontend connected to the Render API if the variable is absent.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://lab-experience-api.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/Adeshina')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  profile: () => api.get('/auth/profile'),
  updateProfile: (fullName: string) => api.patch('/auth/profile', { fullName }),
  users: () => api.get('/users'),
  setUserStatus: (id: string, status: string, reason?: string) => api.patch(`/users/${id}/status`, { status, reason }),
};

// Group 12 homepage names
export const groupMembersApi = {
  list: () => api.get('/group-members'),
  unlock: (password: string) => api.post('/group-members/unlock', { password }),
  add: (name: string, token: string) => api.post('/group-members', { name }, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id: string, name: string, token: string) => api.patch(`/group-members/${id}`, { name }, { headers: { Authorization: `Bearer ${token}` } }),
  remove: (id: string, token: string) => api.delete(`/group-members/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
};

// Equipment
export const equipmentApi = {
  getAll: (params?: any) => api.get('/equipment', { params }),
  getOne: (id: string) => api.get(`/equipment/${id}`),
  availability: (id: string, date: string) => api.get(`/equipment/${id}/availability`, { params: { date } }),
  create: (data: any) => api.post('/equipment', data),
  update: (id: string, data: any) => api.patch(`/equipment/${id}`, data),
  delete: (id: string) => api.delete(`/equipment/${id}`),
};

// Bookings
export const bookingApi = {
  create: (data: any) => api.post('/bookings', data),
  my: () => api.get('/bookings/my'),
  all: (status?: string) => api.get('/bookings', { params: { status } }),
  get: (id: string) => api.get(`/bookings/${id}`),
  approve: (id: string) => api.post(`/bookings/${id}/approve`),
  reject: (id: string, reason: string) => api.post(`/bookings/${id}/reject`, { reason }),
  issue: (id: string) => api.post(`/bookings/${id}/issue`),
  return: (id: string, returnCondition: string, notes?: string) => api.post(`/bookings/${id}/return`, { returnCondition, notes }),
  cancel: (id: string) => api.post(`/bookings/${id}/cancel`),
};

// Laboratories
export const labApi = {
  getAll: () => api.get('/laboratories'),
  getOne: (id: string) => api.get(`/laboratories/${id}`),
  create: (data: any) => api.post('/laboratories', data),
  update: (id: string, data: any) => api.patch(`/laboratories/${id}`, data),
};

// Faults
export const faultApi = {
  report: (data: any) => api.post('/faults', data),
  getAll: (params?: any) => api.get('/faults', { params }),
  my: () => api.get('/faults/my'),
  update: (id: string, data: any) => api.patch(`/faults/${id}`, data),
};

// Reports
export const reportApi = {
  dashboard: () => api.get('/reports/dashboard'),
  bookings: (from?: string, to?: string) => api.get('/reports/bookings', { params: { from, to } }),
  equipment: () => api.get('/reports/equipment'),
  faults: () => api.get('/reports/faults'),
};
