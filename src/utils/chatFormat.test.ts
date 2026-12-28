import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatChatDateKey,
  formatChatDateLabel,
  formatChatTime,
  formatConversationPreviewTime,
  parseChatTimestampMs,
  sortChatMessages,
} from './chatFormat';

test('parseChatTimestampMs normalizes Dubai strings, ISO UTC strings, and JS Date.toString()', () => {
  const dubaiStr = '2026-12-28 06:51:00';
  const isoUtc = '2026-12-28T02:51:00.000Z';
  const jsDateStr = 'Mon Dec 28 2026 06:51:00 GMT+0400 (Gulf Standard Time)';

  const t1 = parseChatTimestampMs(dubaiStr);
  const t2 = parseChatTimestampMs(isoUtc);
  const t3 = parseChatTimestampMs(jsDateStr);
  const t4 = parseChatTimestampMs('28/12/2026 06:51:00 AM');
  const t5 = parseChatTimestampMs('12/28/2026 06:51:00 AM');

  assert.ok(t1 > 0);
  assert.equal(t1, t2);
  assert.equal(t2, t3);
  assert.equal(t3, t4);
  assert.equal(t4, t5);
});

test('sortChatMessages fixes mixed GAS Date.toString(), ISO UTC, and Dubai string scrambling', () => {
  const scrambled = [
    { MessageID: 'MSG-3', SentAt: '2026-12-28 09:05:00', MessageText: 'third' },
    { MessageID: 'MSG-opt', SentAt: 'Sending...', _optimistic: true, MessageText: 'pending' },
    { MessageID: 'MSG-1', SentAt: 'Fri Dec 25 2026 22:15:00 GMT+0400 (Gulf Standard Time)', MessageText: 'first' },
    { MessageID: 'MSG-2', SentAt: '2026-12-27T18:30:00.000Z', MessageText: 'second' }, // 22:30 Dubai
  ];

  const sorted = sortChatMessages(scrambled);
  assert.deepEqual(
    sorted.map((m) => m.MessageID),
    ['MSG-1', 'MSG-2', 'MSG-3', 'MSG-opt']
  );
});

test('formatChatTime, formatChatDateLabel, and formatConversationPreviewTime render clean Dubai labels', () => {
  const nowMs = parseChatTimestampMs('2026-12-28 14:00:00');
  assert.equal(formatChatTime('2026-12-28T02:51:00.000Z'), '6:51 AM');
  assert.equal(formatChatTime('2026-12-28 14:05:00'), '2:05 PM');
  assert.equal(formatChatTime('Sending...'), 'Sending...');
  assert.equal(formatChatDateKey('2026-12-27T21:00:00.000Z'), '2026-12-28'); // 01:00 AM Dubai next day
  assert.equal(formatChatDateLabel('2026-12-28 06:51:00', nowMs), 'Today');
  assert.equal(formatChatDateLabel('2026-12-27 23:59:00', nowMs), 'Yesterday');
  assert.equal(formatChatDateLabel('2026-12-25 10:00:00', nowMs), '25 Dec 2026');
  assert.equal(formatConversationPreviewTime('2026-12-28 06:51:00', nowMs), '6:51 AM');
  assert.equal(formatConversationPreviewTime('2026-12-27 10:00:00', nowMs), 'Yesterday');
  assert.equal(formatConversationPreviewTime('2026-12-25 10:00:00', nowMs), '25 Dec');
});
