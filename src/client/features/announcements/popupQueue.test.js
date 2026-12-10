import test from 'node:test';
import assert from 'node:assert/strict';
import { pendingPopups } from './popupQueue.js';

const n = (id, extra) => ({ id, type: 'announcement', isRead: false, createdAt: `2026-12-10T10:0${id}:00Z`, ...extra });
const ids = (list) => list.map((x) => x.id);

test('merges, de-duplicates and orders oldest first', () => {
  assert.deepEqual(ids(pendingPopups([n(2), n(1)], [n(3), n(2)], new Set())), [1, 2, 3]);
});
test('ignores other types', () => {
  assert.deepEqual(pendingPopups([], [n(1, { type: 'deposit' })], new Set()), []);
});
test('read in the bell removes it even if fetched as unread', () => {
  assert.deepEqual(pendingPopups([n(1)], [n(1, { isRead: true })], new Set()), []);
});
test('dismissed never returns', () => {
  assert.deepEqual(pendingPopups([n(1)], [n(1)], new Set([1])), []);
});
