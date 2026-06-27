import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Survey API
export const submitSurvey = async (surveyData) => {
  const response = await api.post('/survey', surveyData);
  return response.data;
};

export const getAllSurveys = async (page = 1, limit = 10) => {
  const response = await api.get(`/survey?page=${page}&limit=${limit}`);
  return response.data;
};

export const getSurveyById = async (id) => {
  const response = await api.get(`/survey/${id}`);
  return response.data;
};

// Dashboard API
export const getAnalytics = async () => {
  const response = await api.get('/dashboard/analytics');
  return response.data;
};

export const getDashboardData = async (page = 1, limit = 10, status = '') => {
  const response = await api.get(`/dashboard/data?page=${page}&limit=${limit}&status=${status}`);
  return response.data;
};

export const downloadCSV = async () => {
  const response = await api.get('/dashboard/download/csv', {
    responseType: 'blob'
  });
  return response.data;
};

export const getCallLogs = async (page = 1, limit = 10) => {
  const response = await api.get(`/dashboard/call-logs?page=${page}&limit=${limit}`);
  return response.data;
};

// Call API
export const retryCall = async (id) => {
  const response = await api.post(`/calls/retry/${id}`);
  return response.data;
};

export const retryAllFailedCalls = async () => {
  const response = await api.post('/calls/retry-all');
  return response.data;
};

export const deleteSurvey = async (id) => {
  const response = await api.delete(`/calls/${id}`);
  return response.data;
};

export default api;
