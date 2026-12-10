import { Product, IProductDocument } from '../../models/Product';
import { User } from '../../models/User';
import { Category } from '../../models/Category';
import {
  categorySchema,
  conditionSchema,
  createProductSchema,
  updateProductSchema
} from './product.validation';
import { z } from 'zod';

export interface ProductFilterQuery {
  search?: string;
  category?: string;
  categories?: string | string[];
  listingMode?: string;
  block?: string;
  condition?: string;
  available?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sellerId?: string;
  communityId?: string;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  cursor?: string;
  page?: string | number;
  limit?: string | number;
}

export class ProductQueryError extends Error {}

const sortFields = {
  newest: { field: 'createdAt', direction: -1 },
  price_asc: { field: 'price', direction: 1 },
  price_desc: { field: 'price', direction: -1 },
  popular: { field: 'views', direction: -1 }
} as const;

const cursorSchema = z.object({
  value: z.union([z.string(), z.number()]),
  id: z.string().regex(/^[a-f\d]{24}$/i)
});

const priceQuerySchema = z.union([
  z
    .string()
    .regex(/^\d+(?:\.\d{1,2})?$/)
    .transform(Number),
  z.number().finite()
]);

export const productListQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    category: categorySchema.optional(),
    categories: z.union([z.string().trim().max(300), z.array(categorySchema)]).optional(),
    listingMode: z.enum(['sell', 'rent', 'giveaway', 'all']).optional(),
    block: z.string().trim().max(60).optional(),
    condition: z.union([conditionSchema, z.literal('All')]).optional(),
    available: z.enum(['all', 'true', 'false']).optional(),
    minPrice: priceQuerySchema.optional(),
    maxPrice: priceQuerySchema.optional(),
    sellerId: z
      .string()
      .regex(/^[a-f\d]{24}$/i)
      .optional(),
    communityId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, 'Invalid communityId')
      .optional(),
    sortBy: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).optional(),
    cursor: z.string().max(300).optional(),
    page: z.union([z.string().regex(/^\d+$/).transform(Number), z.number().int()]).optional(),
    limit: z.union([z.string().regex(/^\d+$/).transform(Number), z.number().int()]).optional()
  })
  .strict();

export class ProductService {
  private static async getUserProductCollection(userId: string, field: 'cart' | 'recentlyViewed') {
    const user = await User.findById(userId).select(field);
    if (!user) throw new Error('User not found');
    const productIds = user[field].map((id) => id.toString());
    if (productIds.length === 0) return [];

    const products = await Product.find({
      _id: { $in: productIds },
      deletedAt: null,
      status: { $nin: ['archived', 'sold', 'draft'] }
    })
      .populate(
        'seller',
        'name email phone avatar block flatNumber hideFlatNumber badges rating ratingCount upiId role'
      )
      .lean();
    const byId = new Map(products.map((product) => [product._id.toString(), product]));
    return productIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((product: any) => {
        if (product.seller?.hideFlatNumber) {
          product.seller.flatNumber = 'Masked for Privacy (Revealed after order)';
        }
        return product;
      });
  }

  static async getCart(userId: string) {
    return this.getUserProductCollection(userId, 'cart');
  }

  static async addToCart(userId: string, productId: string) {
    const product = await Product.exists({
      _id: productId,
      available: true,
      deletedAt: null,
      status: 'active'
    });
    if (!product) throw new Error('Listing is unavailable');

    const user = await User.findById(userId).select('cart');
    if (!user) throw new Error('User not found');
    if (user.cart.some((id) => id.toString() === productId)) return user.cart;
    if (user.cart.length >= 50) throw new Error('Your cart can contain up to 50 listings');

    const updated = await User.findOneAndUpdate(
      { _id: userId, 'cart.49': { $exists: false } },
      { $addToSet: { cart: productId } },
      { new: true }
    ).select('cart');
    if (!updated) throw new Error('Your cart changed; please retry');
    return updated.cart;
  }

  static async removeFromCart(userId: string, productId: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { cart: productId } },
      { new: true }
    ).select('cart');
    if (!user) throw new Error('User not found');
    return user.cart;
  }

  static async getRecentlyViewed(userId: string) {
    return this.getUserProductCollection(userId, 'recentlyViewed');
  }

  static async recordRecentlyViewed(userId: string, productId: string) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, deletedAt: null, status: { $nin: ['archived', 'sold', 'draft'] } },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!product) throw new Error('Product not found');

    await User.updateOne({ _id: userId }, { $pull: { recentlyViewed: product._id } });
    const user = await User.findByIdAndUpdate(
      userId,
      { $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 20 } } },
      { new: true }
    ).select('_id');
    if (!user) throw new Error('User not found');
  }

  static async getWishlist(userId: string) {
    const user = await User.findById(userId).select('wishlist');
    if (!user) throw new Error('User not found');
    const products = await Product.find({
      _id: { $in: user.wishlist },
      deletedAt: null,
      status: { $nin: ['archived', 'sold', 'draft'] }
    })
      .populate(
        'seller',
        'name email phone avatar block flatNumber hideFlatNumber badges rating ratingCount upiId role'
      )
      .lean();
    const byId = new Map(products.map((product) => [product._id.toString(), product]));
    return user.wishlist
      .map((id) => byId.get(id.toString()))
      .filter(Boolean)
      .map((product: any) => {
        if (product.seller?.hideFlatNumber) {
          product.seller.flatNumber = 'Masked for Privacy (Revealed after order)';
        }
        return product;
      });
  }

  static async toggleWishlist(userId: string, productId: string) {
    const productExists = await Product.exists({
      _id: productId,
      deletedAt: null,
      status: { $nin: ['archived', 'sold', 'draft'] }
    });
    if (!productExists) throw new Error('Product not found');

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const user = await User.findById(userId).select('wishlist');
      if (!user) throw new Error('User not found');
      const alreadySaved = user.wishlist.some((id) => id.toString() === productId);
      const condition = alreadySaved
        ? { _id: userId, wishlist: productId }
        : { _id: userId, wishlist: { $ne: productId }, 'wishlist.199': { $exists: false } };
      const update = alreadySaved
        ? { $pull: { wishlist: productId } }
        : { $addToSet: { wishlist: productId } };
      const updated = await User.findOneAndUpdate(condition, update, { new: true }).select(
        'wishlist'
      );
      if (updated) {
        return {
          saved: !alreadySaved,
          wishlist: updated.wishlist.map((id) => id.toString())
        };
      }
    }

    throw new Error('Wishlist changed while being updated; please retry');
  }

  static async clearWishlist(userId: string) {
    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: { wishlist: [] } },
      { new: true }
    ).select('wishlist');
    if (!updated) throw new Error('User not found');
    return { cleared: true, wishlist: [] as string[] };
  }

  static async listProducts(query: ProductFilterQuery) {
    const parsedQuery = productListQuerySchema.safeParse(query);
    if (!parsedQuery.success) {
      throw new ProductQueryError(
        parsedQuery.error.issues[0]?.message || 'Invalid product search filters'
      );
    }
    query = parsedQuery.data;

    const filter: Record<string, any> = {
      deletedAt: null,
      status: { $nin: ['archived', 'sold', 'draft'] }
    };

    if (query.available && !['all', 'true', 'false'].includes(query.available)) {
      throw new Error('Invalid availability filter');
    }

    if (query.available !== 'all') {
      filter.available = query.available === 'false' ? false : true;
    }

    if (query.category && query.category !== 'All') {
      filter.category = query.category;
    } else if (query.categories) {
      const categoryList = (
        Array.isArray(query.categories) ? query.categories : String(query.categories).split(',')
      )
        .map((c) => c.trim())
        .filter((c) => c && c !== 'All');
      if (categoryList.length > 0) {
        filter.category = { $in: categoryList };
      }
    }

    if (query.communityId) {
      filter.communityId = query.communityId;
    }

    if (query.listingMode && query.listingMode !== 'all') {
      filter.listingMode = query.listingMode;
    }

    if (query.block && query.block !== 'All') {
      filter.block = query.block;
    }

    if (query.condition && query.condition !== 'All') {
      filter.condition = query.condition;
    }

    if (query.sellerId) {
      filter.seller = query.sellerId;
    }

    const minPrice = query.minPrice as number | undefined;
    const maxPrice = query.maxPrice as number | undefined;
    if (
      (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
    ) {
      throw new ProductQueryError('Invalid price range');
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    let hasTextSearch = false;
    if (query.search && query.search.trim()) {
      hasTextSearch = true;
      filter.$text = { $search: query.search.trim().slice(0, 100) };
    }

    const sortDefinition = sortFields[query.sortBy as keyof typeof sortFields] || sortFields.newest;
    const sort: Record<string, any> =
      hasTextSearch && !query.sortBy
        ? { score: { $meta: 'textScore' }, createdAt: -1, _id: -1 }
        : {
            [sortDefinition.field]: sortDefinition.direction,
            _id: -1
          };
    const requestedLimit = query.limit === undefined ? 24 : Number(query.limit);
    if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
      throw new ProductQueryError('Product page size must be a positive integer');
    }
    const limit = Math.min(requestedLimit, 100);
    const page = query.page === undefined ? 1 : Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      throw new ProductQueryError('Product page number must be a positive integer');
    }

    if (query.cursor) {
      let cursor: z.infer<typeof cursorSchema>;
      try {
        cursor = cursorSchema.parse(JSON.parse(Buffer.from(query.cursor, 'base64url').toString()));
      } catch {
        throw new ProductQueryError('Invalid product pagination cursor');
      }

      const operator = sortDefinition.direction === 1 ? '$gt' : '$lt';
      let value: Date | number;
      if (sortDefinition.field === 'createdAt') {
        const dateValue = new Date(String(cursor.value));
        if (Number.isNaN(dateValue.getTime())) {
          throw new ProductQueryError('Invalid product pagination cursor');
        }
        value = dateValue;
      } else {
        const numericValue = Number(cursor.value);
        if (!Number.isFinite(numericValue)) {
          throw new ProductQueryError('Invalid product pagination cursor');
        }
        value = numericValue;
      }
      filter.$and = [
        {
          $or: [
            { [sortDefinition.field]: { [operator]: value } },
            { [sortDefinition.field]: value, _id: { $lt: cursor.id } }
          ]
        }
      ];
    }

    const productQuery = Product.find(
      filter,
      hasTextSearch ? { score: { $meta: 'textScore' } } : undefined
    )
      .populate(
        'seller',
        'name email phone avatar block flatNumber hideFlatNumber badges rating ratingCount upiId role'
      )
      .sort(sort);

    if (!query.cursor && page > 1) {
      productQuery.skip((page - 1) * limit);
    }

    const products = await productQuery.limit(limit + 1).lean();

    const hasMore = products.length > limit;
    if (hasMore) products.pop();

    // Mask flat number if seller enabled privacy toggle
    const sanitized = products.map((prod: any) => {
      if (prod.seller && prod.seller.hideFlatNumber) {
        prod.seller.flatNumber = 'Masked for Privacy (Revealed after order)';
      }
      return prod;
    });

    const lastProduct = products[products.length - 1];
    const nextCursor =
      hasMore && lastProduct
        ? Buffer.from(
            JSON.stringify({
              value: lastProduct[sortDefinition.field],
              id: lastProduct._id.toString()
            })
          ).toString('base64url')
        : null;

    return { products: sanitized, nextCursor };
  }

  static async getProductById(id: string) {
    const product = await Product.findOneAndUpdate(
      { _id: id, deletedAt: null, status: { $nin: ['archived', 'sold', 'draft'] } },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate(
        'seller',
        'name email phone avatar block flatNumber hideFlatNumber badges rating ratingCount upiId role joinedDate bio'
      )
      .lean();

    if (!product) throw new Error('Product not found');

    const sanitized: any = { ...product };
    if (sanitized.seller && sanitized.seller.hideFlatNumber) {
      sanitized.seller.flatNumber = 'Masked for Privacy (Revealed after order)';
    }

    return sanitized;
  }

  static async createProduct(userId: string, data: unknown) {
    const parsed = createProductSchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const input = parsed.data;
    if (!(await Category.exists({ name: input.category, active: true }))) {
      throw new Error('Choose an active listing category');
    }

    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const price = input.listingMode === 'giveaway' ? 0 : input.price;
    const handoverOptions =
      input.handoverOptions && input.handoverOptions.length > 0
        ? input.handoverOptions
        : [
            'Doorstep Delivery',
            'Club House / Security Gate Drop-box',
            'Direct Pickup from Seller Flat'
          ];

    const images =
      input.images && input.images.filter(Boolean).length > 0
        ? input.images.filter(Boolean)
        : ['https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600'];

    const product = await Product.create({
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      listingMode: input.listingMode,
      price,
      rentDuration: input.listingMode === 'rent' ? input.rentDuration || 'day' : undefined,
      rentDeposit: input.listingMode === 'rent' ? input.rentDeposit || 0 : 0,
      condition: input.condition || 'Like New',
      images,
      handoverOptions,
      tags: input.tags || [],
      status: input.status || 'active',
      seller: userId,
      block: user.block || 'Tower A',
      available: !input.status || input.status === 'active'
    });

    return Product.findById(product._id).populate('seller', '-passwordHash -tokenVersion');
  }

  static async updateProduct(userId: string, productId: string, data: unknown, userRole: string) {
    const parsed = updateProductSchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    if (
      parsed.data.category &&
      !(await Category.exists({ name: parsed.data.category, active: true }))
    ) {
      throw new Error('Choose an active listing category');
    }

    const product = await Product.findOne({ _id: productId, deletedAt: null });
    if (!product) throw new Error('Product not found');

    if (product.seller.toString() !== userId && userRole !== 'committee_admin') {
      throw new Error('Unauthorized to modify this listing');
    }

    const updateData = { ...parsed.data };
    if (
      updateData.status === 'sold' ||
      updateData.status === 'archived' ||
      updateData.status === 'draft'
    ) {
      Object.assign(updateData, { available: false });
    } else if (updateData.status === 'active') {
      Object.assign(updateData, { available: true });
    }
    const updated = await Product.findByIdAndUpdate(productId, updateData, {
      new: true,
      runValidators: true
    }).populate('seller', '-passwordHash -tokenVersion');

    return updated;
  }

  static async deleteProduct(userId: string, productId: string, userRole: string) {
    const product = await Product.findOne({ _id: productId, deletedAt: null });
    if (!product) throw new Error('Product not found');

    if (product.seller.toString() !== userId && userRole !== 'committee_admin') {
      throw new Error('Unauthorized to delete this listing');
    }

    await Product.findByIdAndUpdate(productId, {
      $set: { deletedAt: new Date(), status: 'archived', available: false }
    });
    return { success: true };
  }

  static async toggleAvailability(userId: string, productId: string) {
    const product = await Product.findOne({ _id: productId, deletedAt: null });
    if (!product) throw new Error('Product not found');

    if (product.seller.toString() !== userId) {
      throw new Error('Unauthorized to modify this listing');
    }

    product.available = !product.available;
    product.status = product.available ? 'active' : 'archived';
    await product.save();

    return product;
  }

  static async listNeighborhoodSellers(filters?: { block?: string; category?: string }) {
    const match: Record<string, unknown> = {
      deletedAt: null,
      available: true,
      status: { $nin: ['archived', 'sold', 'draft'] }
    };

    if (filters?.block && filters.block !== 'All') {
      match.block = filters.block;
    }
    if (filters?.category && filters.category !== 'All') {
      match.category = filters.category;
    }

    const aggregated = await Product.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$seller',
          activeListingsCount: { $sum: 1 },
          categories: { $addToSet: '$category' },
          totalViews: { $sum: '$views' }
        }
      },
      { $sort: { activeListingsCount: -1, totalViews: -1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'seller'
        }
      },
      { $unwind: '$seller' },
      {
        $match: {
          'seller.isSuspended': { $ne: true }
        }
      },
      {
        $project: {
          _id: '$seller._id',
          name: '$seller.name',
          avatar: '$seller.avatar',
          block: '$seller.block',
          flatNumber: '$seller.flatNumber',
          hideFlatNumber: '$seller.hideFlatNumber',
          badges: '$seller.badges',
          rating: '$seller.rating',
          ratingCount: '$seller.ratingCount',
          role: '$seller.role',
          bio: '$seller.bio',
          activeListingsCount: 1,
          categories: 1,
          totalViews: 1
        }
      }
    ]);

    return aggregated.map((entry: any) => ({
      ...entry,
      flatNumber: entry.hideFlatNumber
        ? 'Masked for Privacy (Revealed after order)'
        : entry.flatNumber
    }));
  }
}
