import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiError(error) {
  const payload = error?.response?.data?.error;
  if (payload && typeof payload === 'object') {
    return {
      code: payload.code || 'API_ERROR',
      message: payload.message || 'Request failed',
      details: Array.isArray(payload.details) ? payload.details : [],
    };
  }
  if (error?.code === 'ECONNABORTED') {
    return {
      code: 'TIMEOUT',
      message: 'The request timed out. Please try again.',
      details: [],
    };
  }
  return {
    code: 'NETWORK_ERROR',
    message: error?.message || 'Unable to connect to the server. Please check if it is running.',
    details: [],
  };
}
