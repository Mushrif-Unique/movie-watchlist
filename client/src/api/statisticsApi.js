import { apiClient } from './client.js';

export const statisticsApi = {
  async get() {
    const response = await apiClient.get('/statistics');
    return response.data;
  },
};
