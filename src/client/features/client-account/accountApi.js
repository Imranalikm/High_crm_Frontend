import { apiClient } from '@/shared/api/client/apiClient';

/** Real "My Account" data for the signed-in client. */
export const accountApi = {
  async overview() {
    const res = await apiClient.get('/panel/overview');
    return res?.data;
  },
  async setPrimary(login) {
    return apiClient.put('/panel/primary-account', { login });
  },
  async preferences() {
    const res = await apiClient.get('/panel/preferences');
    return res?.data;
  },
  async savePreferences(patch) {
    const res = await apiClient.put('/panel/preferences', patch);
    return res?.data;
  },
  async activity(limit = 150) {
    const res = await apiClient.get(`/panel/activity?limit=${limit}`);
    return res?.data || [];
  },
  async changePassword(currentPassword, newPassword) {
    return apiClient.put('/panel/password', { currentPassword, newPassword });
  },
};
