/**
 * The announcements still waiting to be shown as popups, oldest first.
 * `fetched` is the unread list from the server, `live` the bell's items (which know what has been read).
 */
export function pendingPopups(fetched, live, dismissed) {
  const byId = new Map();
  for (const n of [...fetched, ...live]) {
    if (n.type !== 'announcement') continue;
    if (!byId.has(n.id) || n.isRead) byId.set(n.id, n);
  }
  return [...byId.values()]
    .filter((n) => !n.isRead && !dismissed.has(n.id))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id);
}
