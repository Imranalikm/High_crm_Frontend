import { useEffect, useState } from 'react';
import { socketClient } from '@/shared/api/client/socketClient';

/**
 * Live USD→INR rate. Starts from `initial` (loaded from the API) and follows the
 * server's Socket.IO "fx:rate" pushes, so open pages update without a reload.
 * @returns {number} INR per 1 USD (0 = INR deposits unavailable)
 */
export function useLiveFxRate(initial = 0) {
  const [live, setLive] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) return undefined;
    const socket = socketClient.connect(token);
    const onRate = (msg) => setLive(Number(msg?.usdInrRate) || 0);
    socket.on('fx:rate', onRate);
    return () => { socket.off('fx:rate', onRate); };
  }, []);

  return live ?? initial;
}
