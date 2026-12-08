import { apiClient } from '@/shared/api/client/apiClient';

export const adminFinanceApi = {
  async getDeposits(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'ALL') params.append('status', filters.status);
    if (filters.method && filters.method !== 'ALL') params.append('method', filters.method);
    
    const data = await apiClient.get(`/deposits?${params.toString()}`);
    return data.data || [];
  },

  async getDepositById(id) {
    const data = await apiClient.get(`/deposits/${id}`);
    return data.data;
  },

  async approveDeposit(id) {
    const data = await apiClient.put(`/deposits/${id}/approve`);
    return data;
  },

  async rejectDeposit(id, reason = '') {
    const data = await apiClient.put(`/deposits/${id}/reject`, { reason });
    return data;
  },

  async flagDeposit(id, reason = '') {
    const data = await apiClient.put(`/deposits/${id}/flag`, { reason });
    return data;
  },

  async createDeposit(payload) {
    const data = await apiClient.post('/deposits', payload);
    return data;
  },

  // Edit a deposit: amount/method/transaction ID while pending, notes at any status
  async updateDeposit(id, payload) {
    const data = await apiClient.put(`/deposits/${id}`, payload);
    return data;
  },

  // Take back an approval: withdraws the credited amount from the MT5 account
  async revertDeposit(id, reason) {
    const data = await apiClient.put(`/deposits/${id}/revert`, { reason });
    return data;
  },

  async getWithdrawals(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'ALL') params.append('status', filters.status);
    if (filters.method && filters.method !== 'ALL') params.append('method', filters.method);
    
    const data = await apiClient.get(`/withdrawals?${params.toString()}`);
    return data.withdrawals || data.data || [];
  },

  async getWithdrawalById(id) {
    const data = await apiClient.get(`/withdrawals/${id}`);
    return data.data;
  },

  async approveWithdrawal(id) {
    const data = await apiClient.put(`/withdrawals/${id}/approve`);
    return data;
  },

  async rejectWithdrawal(id, reason = '') {
    const data = await apiClient.put(`/withdrawals/${id}/reject`, { reason });
    return data;
  },

  async createWithdrawal(payload) {
    const data = await apiClient.post('/withdrawals', payload);
    return data;
  },

  /* Balance operations: Credit, Charge, Correction, Bonus, Commission, Tax, Dividend... */
  async getBalanceOperations(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') params.append(k, v);
    });
    const data = await apiClient.get(`/balance-operations?${params.toString()}`);
    return data.data || [];
  },

  async createBalanceOperation(payload) {
    return apiClient.post('/balance-operations', payload);
  }
};
