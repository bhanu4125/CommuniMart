import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Notice } from '../models/Notice';
import { NoticeService } from '../modules/notices/notice.service';

describe('Community Announcement Banner API', () => {
  const originalFind = Notice.find;

  afterEach(() => {
    Notice.find = originalFind;
  });

  it('queries unresolved urgent alerts and flash vendor updates with bounded limit', async () => {
    let capturedFilter: Record<string, any> | undefined;
    let capturedLimit: number | undefined;

    (Notice as any).find = (filter: Record<string, any>) => {
      capturedFilter = filter;
      return {
        populate() {
          return this;
        },
        sort() {
          return this;
        },
        limit(n: number) {
          capturedLimit = n;
          return this;
        },
        lean: async () => [{ _id: 'n1', title: 'Fresh Sourdough Flash Drop', urgency: 'urgent' }]
      };
    };

    const banners = await NoticeService.listUrgentBanners(50);
    assert.strictEqual(capturedFilter?.resolved, false);
    assert.strictEqual(Array.isArray(capturedFilter?.$or), true);
    assert.strictEqual(capturedLimit, 20);
    assert.strictEqual(banners.length, 1);
  });
});
