import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { ChatController, QUICK_INQUIRY_TEMPLATES } from '../modules/chat/chat.controller';
import { ChatService } from '../modules/chat/chat.service';
import { Product } from '../models/Product';

describe('Buyer-to-Neighbor-Seller Quick Inquiry Endpoints', () => {
  const originalProductFindOne = Product.findOne;
  const originalSendMessage = ChatService.sendMessage;

  afterEach(() => {
    Product.findOne = originalProductFindOne;
    ChatService.sendMessage = originalSendMessage;
  });

  it('returns curated quick inquiry templates', async () => {
    let payload: any;
    await ChatController.getQuickReplyTemplates(
      {} as any,
      {
        json(body: any) {
          payload = body;
        }
      } as any
    );

    assert.strictEqual(payload.success, true);
    assert.deepStrictEqual(payload.data, QUICK_INQUIRY_TEMPLATES);
  });

  it('resolves seller from product and sends quick inquiry message', async () => {
    (Product as any).findOne = () => ({
      select: async () => ({
        _id: 'prod-inq-1',
        seller: 'seller-inq-1'
      })
    });

    let sentArgs: any;
    (ChatService as any).sendMessage = async (args: any) => {
      sentArgs = args;
      return { _id: 'msg-1', ...args };
    };

    const resState: { status: number; body: any } = { status: 200, body: null };
    await ChatController.sendQuickInquiry(
      {
        user: { _id: 'buyer-inq-1' },
        body: { productId: 'prod-inq-1', templateIndex: 1 }
      } as any,
      {
        status(code: number) {
          resState.status = code;
          return this;
        },
        json(body: any) {
          resState.body = body;
          return this;
        }
      } as any
    );

    assert.strictEqual(resState.status, 201);
    assert.strictEqual(sentArgs.recipientId, 'seller-inq-1');
    assert.strictEqual(sentArgs.text, QUICK_INQUIRY_TEMPLATES[1]);
    assert.strictEqual(sentArgs.isQuickReply, true);
  });
});
