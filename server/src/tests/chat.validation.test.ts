import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { messageSchema } from '../modules/chat/chat.service';

const message = {
  senderId: '0123456789abcdef01234567',
  recipientId: 'abcdef0123456789abcdef01',
  text: 'Hello neighbor'
};

describe('chat message validation', () => {
  it('trims valid text and rejects empty, oversized, and malformed messages', () => {
    const parsed = messageSchema.safeParse({ ...message, text: '  Hello neighbor  ' });
    assert.equal(parsed.success, true);
    if (parsed.success) assert.equal(parsed.data.text, 'Hello neighbor');

    assert.equal(messageSchema.safeParse({ ...message, text: ' ' }).success, false);
    assert.equal(messageSchema.safeParse({ ...message, text: 'x'.repeat(2001) }).success, false);
    assert.equal(messageSchema.safeParse({ ...message, recipientId: 'not-an-id' }).success, false);
  });
});
