import { apiClient } from '@/shared/api/client/apiClient';

const BASE = '/notifications/broadcasts';

export const broadcastApi = {
  send: (body) => apiClient.post(BASE, body, { timeout: 60000 }),
  preview: async (body) => (await apiClient.post(`${BASE}/preview`, body)).data.count,
  history: (page, limit) => apiClient.get(`${BASE}?page=${page}&limit=${limit}`),
  withdraw: (id) => apiClient.post(`${BASE}/${id}/withdraw`),
  options: async () => (await apiClient.get(`${BASE}/options`)).data,
  searchClients: async (q) => (await apiClient.get(`${BASE}/clients?q=${encodeURIComponent(q)}`)).data,
};
