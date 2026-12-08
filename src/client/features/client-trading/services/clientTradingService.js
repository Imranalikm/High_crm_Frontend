import { apiClient } from '@/shared/api/client/apiClient';

const qs = (params) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v) sp.append(k, v); });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

/** Read-only trading data for the signed-in client (the server limits everything to their own accounts). */
export const clientTradingService = {
  async accounts() {
    const res = await apiClient.get('/panel/trading/accounts');
    return res?.data || [];
  },

  async pendingOrders(login) {
    const res = await apiClient.get(`/panel/trading/orders/pending${qs({ login })}`);
    return res?.data || [];
  },

  async orderHistory({ from, to, login }) {
    const res = await apiClient.get(`/panel/trading/orders/history${qs({ from, to, login })}`);
    return res?.data || [];
  },

  async tradeHistory({ from, to, login }) {
    const res = await apiClient.get(`/panel/trading/history${qs({ from, to, login })}`);
    return res?.data || [];
  },
};
