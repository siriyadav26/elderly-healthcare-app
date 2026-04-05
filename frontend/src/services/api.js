import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.1.3:5000/api'; // Update with your machine's IP for mobile testing

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  faceLogin: (data) => api.post('/auth/face-login', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
};

export const medicineAPI = {
  getAll: () => api.get('/medicines'),
  create: (data) => api.post('/medicines', data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  delete: (id) => api.delete(`/medicines/${id}`),
  markTaken: (id) => api.post(`/medicines/${id}/taken`),
};

export const moodAPI = {
  create: (data) => api.post('/moods', data),
  getAll: () => api.get('/moods'),
};

export const gameAPI = {
  saveScore: (data) => api.post('/games/score', data),
  getStats: () => api.get('/games/stats'),
};

export const chatbotAPI = {
  sendMessage: (message) => api.post('/chatbot/message', { message }),
};

export const sosAPI = {
  trigger: (location) => api.post('/sos/trigger', { location }),
};

export default api;