export type FulfillmentStage =
  'Requested' | 'Accepted by Neighbor' | 'Ready for Handover' | 'Completed';

export interface SellerProductInput {
  title: string;
  category: string;
  price: number;
  stock: number;
}

export interface SellerProductRecord extends SellerProductInput {
  id: string;
  active: boolean;
}

export interface FulfillmentOrderRecord {
  id: string;
  productId: string;
  buyerFlat: string;
  quantity: number;
  stage: FulfillmentStage;
}

const VALID_TRANSITIONS: Record<FulfillmentStage, FulfillmentStage[]> = {
  Requested: ['Accepted by Neighbor'],
  'Accepted by Neighbor': ['Ready for Handover'],
  'Ready for Handover': ['Completed'],
  Completed: []
};

export function createSellerListing(
  catalog: SellerProductRecord[],
  input: SellerProductInput
): SellerProductRecord {
  const title = input.title.trim();
  if (title.length < 3) {
    throw new Error('Listing title must be at least 3 characters');
  }
  if (input.price < 0) {
    throw new Error('Price cannot be negative');
  }
  if (input.stock < 1) {
    throw new Error('Initial stock must be at least 1');
  }

  const created: SellerProductRecord = {
    id: `prod-${catalog.length + 1}`,
    title,
    category: input.category.trim() || 'General',
    price: input.price,
    stock: input.stock,
    active: true
  };
  catalog.push(created);
  return created;
}

export function advanceOrderStage(
  order: FulfillmentOrderRecord,
  nextStage: FulfillmentStage,
  catalog: SellerProductRecord[]
): FulfillmentOrderRecord {
  const allowed = VALID_TRANSITIONS[order.stage];
  if (!allowed.includes(nextStage)) {
    throw new Error(`Invalid transition from ${order.stage} to ${nextStage}`);
  }

  if (nextStage === 'Accepted by Neighbor') {
    const product = catalog.find((item) => item.id === order.productId);
    if (!product || product.stock < order.quantity) {
      throw new Error('Insufficient stock to accept order');
    }
    product.stock -= order.quantity;
  }

  order.stage = nextStage;
  return order;
}
