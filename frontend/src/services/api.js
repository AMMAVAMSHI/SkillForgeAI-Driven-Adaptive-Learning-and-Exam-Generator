import axios from 'axios';

const API_BASE = 'http://localhost:8086/api';
const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) { localStorage.clear(); window.location.href = '/login'; }
  return Promise.reject(err);
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const studentCourseAPI = {
  getAll: () => api.get('/student/courses'),
  getEnrolled: () => api.get('/student/courses/enrolled'),
  getById: (id) => api.get(`/student/courses/${id}`),
  enroll: (id) => api.post(`/student/courses/${id}/enroll`),
  getModules: (courseId) => api.get(`/student/courses/${courseId}/modules`),
};

export const studentQuizAPI = {
  getAssigned: () => api.get('/student/quizzes'),
  getById: (id) => api.get(`/student/quizzes/${id}`),
  start: (id) => api.post(`/student/quizzes/${id}/start`),
  submit: (attemptId, answers) => api.post(`/student/attempts/${attemptId}/submit`, answers),
  getResult: (attemptId) => api.get(`/student/attempts/${attemptId}/result`),
};

export const studentUserAPI = {
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),
  changePassword: (data) => api.post('/student/profile/change-password', data),
  getAnalytics: () => api.get('/student/analytics'),
  getNotifications: () => api.get('/student/notifications'),
  markNotificationsRead: () => api.post('/student/notifications/mark-read'),
};

export const instructorCourseAPI = {
  getAll: () => api.get('/instructor/courses'),
  create: (data) => api.post('/instructor/courses', data),
  update: (id, data) => api.put(`/instructor/courses/${id}`, data),
  delete: (id) => api.delete(`/instructor/courses/${id}`),
  createModule: (courseId, data) => api.post(`/instructor/courses/${courseId}/modules`, data),
  updateModule: (id, data) => api.put(`/instructor/modules/${id}`, data),
  deleteModule: (id) => api.delete(`/instructor/modules/${id}`),
  getModules: (courseId) => api.get(`/student/courses/${courseId}/modules`),
};

export const instructorQuizAPI = {
  getAll: () => api.get('/instructor/quizzes'),
  getById: (id) => api.get(`/instructor/quizzes/${id}`),
  create: (data) => api.post('/instructor/quizzes', data),
  update: (id, data) => api.put(`/instructor/quizzes/${id}`, data),
  delete: (id) => api.delete(`/instructor/quizzes/${id}`),
  assign: (id, studentIds) => api.post(`/instructor/quizzes/${id}/assign`, studentIds),
  generateAI: (data) => api.post('/instructor/quizzes/generate-ai', data),
};

export const instructorUserAPI = {
  getStudents: () => api.get('/instructor/students'),
  getProfile: () => api.get('/instructor/profile'),
  updateProfile: (data) => api.put('/instructor/profile', data),
  getAnalytics: () => api.get('/instructor/analytics'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getStudents: () => api.get('/admin/students'),
  getInstructors: () => api.get('/admin/instructors'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUser: (id) => api.post(`/admin/users/${id}/toggle-status`),
  getCourses: () => api.get('/admin/courses'),
  getAnalytics: () => api.get('/admin/analytics'),
};

export default api;
