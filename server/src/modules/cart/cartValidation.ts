import { Product } from '../../models/Product';

export interface RequestedCartItem {
  productId: string;
  quantity: number;
}

export interface ValidatedCartItem {
  productId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  sellerId: string;
}

export interface CartValidationIssue {
  productId: string;
  reason: string;
}

export interface CartValidationResult {
  valid: boolean;
  items: ValidatedCartItem[];
  issues: CartValidationIssue[];
  subtotal: number;
}

export const validateAndPriceCart = async (
  requestedItems: RequestedCartItem[],
  buyerId: string
): Promise<CartValidationResult> => {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return {
      valid: false,
      items: [],
      issues: [{ productId: '', reason: 'Cart is empty' }],
      subtotal: 0
    };
  }

  const ids = Array.from(new Set(requestedItems.map((item) => item.productId)));
  const products = await Product.find({
    _id: { $in: ids },
    deletedAt: null
  }).lean();

  const byId = new Map(products.map((p: any) => [p._id.toString(), p]));
  const items: ValidatedCartItem[] = [];
  const issues: CartValidationIssue[] = [];

  for (const reqItem of requestedItems) {
    const product: any = byId.get(reqItem.productId);
    if (!product) {
      issues.push({ productId: reqItem.productId, reason: 'Listing no longer exists' });
      continue;
    }

    if (!product.available || ['sold', 'archived', 'draft'].includes(product.status)) {
      issues.push({ productId: reqItem.productId, reason: 'Listing is no longer available' });
      continue;
    }

    if (product.seller?.toString() === buyerId) {
      issues.push({ productId: reqItem.productId, reason: 'Cannot purchase your own listing' });
      continue;
    }

    if (!Number.isInteger(reqItem.quantity) || reqItem.quantity < 1) {
      issues.push({ productId: reqItem.productId, reason: 'Quantity must be at least 1' });
      continue;
    }

    const availableStock = typeof product.stock === 'number' ? product.stock : 1;
    if (availableStock < reqItem.quantity) {
      issues.push({
        productId: reqItem.productId,
        reason: `Only ${availableStock} unit(s) remaining in stock`
      });
      continue;
    }

    const unitPrice = product.listingMode === 'giveaway' ? 0 : Number(product.price) || 0;
    items.push({
      productId: reqItem.productId,
      title: product.title,
      quantity: reqItem.quantity,
      unitPrice,
      lineTotal: unitPrice * reqItem.quantity,
      sellerId: product.seller?.toString() || ''
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  return {
    valid: issues.length === 0 && items.length > 0,
    items,
    issues,
    subtotal
  };
};
