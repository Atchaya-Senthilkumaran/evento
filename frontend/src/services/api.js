import axios from 'axios';

const normalizeApiBaseUrl = (rawUrl) => {
  if (!rawUrl || !rawUrl.trim()) return '/api';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify the backend server is reachable.';
  }
  if (error?.message === 'Network Error') {
    return `Cannot reach the backend API (${API_BASE_URL}). Verify the backend server is running and CORS is enabled.`;
  }
  return error?.message || fallback;
};

export const getHealthStatus = async () => {
  const { data } = await apiClient.get('/health');
  return data;
};

export const fetchEvents = async ({ search = '', status = 'all' } = {}) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'all') params.status = status;

  const { data } = await apiClient.get('/events', { params });
  return data.data || [];
};

export const fetchEventStats = async () => {
  const { data } = await apiClient.get('/events/stats');
  return data.data;
};

export const fetchEventById = async (id) => {
  const { data } = await apiClient.get(`/events/${id}`);
  return data.data;
};

export const createEvent = async (payload) => {
  const { data } = await apiClient.post('/events', payload);
  return data.data;
};

export const updateEvent = async (id, payload) => {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  return data.data;
};

export const deleteEvent = async (id) => {
  const { data } = await apiClient.delete(`/events/${id}`);
  return data;
};
