/** Normalise leverage to "1:500", whether it is stored as 500, "500", "1:500" or a doubled "1:1:500". */
export function formatLeverage(value, fallback = '') {
  if (value === null || value === undefined || value === '') return fallback;
  const last = String(value).split(':').pop();
  const n = last.replace(/[^\d]/g, '');
  return n ? `1:${Number(n)}` : fallback;
}
