import { apiClient } from './client.js';

export const moviesApi = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== undefined && value !== null && value !== ''
      )
    );
    const response = await apiClient.get('/movies', { params: cleanParams });
    return response.data;
  },

  async getById(id) {
    const response = await apiClient.get(`/movies/${encodeURIComponent(id)}`);
    return response.data;
  },

  async create(payload) {
    const response = await apiClient.post('/movies', payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await apiClient.put(`/movies/${encodeURIComponent(id)}`, payload);
    return response.data;
  },

  async remove(id) {
    await apiClient.delete(`/movies/${encodeURIComponent(id)}`);
  },
};
