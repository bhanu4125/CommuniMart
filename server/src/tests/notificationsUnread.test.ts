import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Notification } from '../models/Notification';
import { NotificationService } from '../modules/notifications/notification.service';

describe('In-App Notification Unread Counter API', () => {
  const originalCountDocuments = Notification.countDocuments;
  const originalCreate = Notification.create;

  afterEach(() => {
    Notification.countDocuments = originalCountDocuments;
    Notification.create = originalCreate;
  });

  it('counts unread notifications where readAt is null', async () => {
    let capturedFilter: Record<string, any> | undefined;
    (Notification as any).countDocuments = async (filter: Record<string, any>) => {
      capturedFilter = filter;
      return 7;
    };

    const count = await NotificationService.getUnreadCount('user-notif-1');
    assert.strictEqual(count, 7);
    assert.deepStrictEqual(capturedFilter, { recipient: 'user-notif-1', readAt: null });
  });

  it('skips self-notifications when actor equals recipient', async () => {
    let created = false;
    (Notification as any).create = async () => {
      created = true;
      return {};
    };

    await NotificationService.create({
      recipient: 'user-1',
      actor: 'user-1',
      type: 'order',
      title: 'Self test',
      body: 'Should not create'
    });
    assert.strictEqual(created, false);
  });
});
