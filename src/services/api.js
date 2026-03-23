import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT token to all requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Logout user if token is invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ AUTHENTICATION ENDPOINTS ============

export const authAPI = {
  login: (email, password) =>
    apiClient.post('/auth/login/', { email, password }),

  register: (email, username, password, role = 'member', firstName = '', lastName = '', phone = '', dob = null, gender = '', address = '') =>
    apiClient.post('/auth/register/', { email, username, password, role, first_name: firstName, last_name: lastName, phone, dob, gender, address }),

  forgotPassword: (email) =>
    apiClient.post('/auth/forgot_password/', { email }),

  resetPassword: (email, otp, newPassword) =>
    apiClient.post('/auth/reset_password/', { email, otp, new_password: newPassword }),

  refreshToken: (refreshToken) =>
    apiClient.post('/auth/refresh/', { refresh: refreshToken }),
};

// ============ MEMBER ENDPOINTS ============

export const memberAPI = {
  getAll: (params = {}) =>
    apiClient.get('/members/', { params }),

  getById: (id) =>
    apiClient.get(`/members/${id}/`),

  getMe: () =>
    apiClient.get('/members/me/'),

  create: (data) =>
    apiClient.post('/members/', data),

  update: (id, data) =>
    apiClient.patch(`/members/${id}/`, data),

  delete: (id) =>
    apiClient.delete(`/members/${id}/`),

  search: (searchTerm, status = '') =>
    apiClient.get('/members/', { params: { search: searchTerm, status } }),
};

// ============ MEMBERSHIP PLAN ENDPOINTS ============

export const membershipPlanAPI = {
  getAll: () =>
    apiClient.get('/membership-plans/'),

  getById: (id) =>
    apiClient.get(`/membership-plans/${id}/`),

  create: (data) =>
    apiClient.post('/membership-plans/', data),

  update: (id, data) =>
    apiClient.patch(`/membership-plans/${id}/`, data),

  delete: (id) =>
    apiClient.delete(`/membership-plans/${id}/`),
};

// ============ PAYMENT ENDPOINTS ============

export const paymentAPI = {
  getAll: (params = {}) =>
    apiClient.get('/payments/', { params }),

  getById: (id) =>
    apiClient.get(`/payments/${id}/`),

  create: (data) =>
    apiClient.post('/payments/', data),

  update: (id, data) =>
    apiClient.patch(`/payments/${id}/`, data),

  getByMember: (memberId) =>
    apiClient.get('/payments/', { params: { member: memberId } }),

  getByStatus: (status) =>
    apiClient.get('/payments/', { params: { status } }),
};

// ============ ATTENDANCE ENDPOINTS ============

export const attendanceAPI = {
  getAll: (params = {}) =>
    apiClient.get('/attendance/', { params }),

  getById: (id) =>
    apiClient.get(`/attendance/${id}/`),

  create: (data) =>
    apiClient.post('/attendance/', data),

  update: (id, data) =>
    apiClient.patch(`/attendance/${id}/`, data),

  getByMember: (memberId) =>
    apiClient.get('/attendance/', { params: { member: memberId } }),

  getByDate: (date) =>
    apiClient.get('/attendance/', { params: { date } }),
};

// ============ TRAINER ENDPOINTS ============

export const trainerAPI = {
  getAll: (params = {}) =>
    apiClient.get('/trainers/', { params }),

  getById: (id) =>
    apiClient.get(`/trainers/${id}/`),

  create: (data) =>
    apiClient.post('/trainers/', data),

  update: (id, data) =>
    apiClient.patch(`/trainers/${id}/`, data),

  getBySpecialty: (specialty) =>
    apiClient.get('/trainers/', { params: { specialty } }),

  getAvailable: () =>
    apiClient.get('/trainers/', { params: { is_available: true } }),
};

// ============ TRAINER SESSION ENDPOINTS ============

export const trainerSessionAPI = {
  getAll: (params = {}) =>
    apiClient.get('/trainer-sessions/', { params }),

  getById: (id) =>
    apiClient.get(`/trainer-sessions/${id}/`),

  create: (data) =>
    apiClient.post('/trainer-sessions/', data),

  update: (id, data) =>
    apiClient.patch(`/trainer-sessions/${id}/`, data),

  getByMember: (memberId) =>
    apiClient.get('/trainer-sessions/', { params: { member: memberId } }),

  getByTrainer: (trainerId) =>
    apiClient.get('/trainer-sessions/', { params: { trainer: trainerId } }),

  cancel: (id) =>
    apiClient.patch(`/trainer-sessions/${id}/`, { status: 'cancelled' }),
};

// Export the main client for any custom requests
export default apiClient;
