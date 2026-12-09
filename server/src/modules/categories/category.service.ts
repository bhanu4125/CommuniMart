import { Category } from '../../models/Category';
import { defaultCategories } from '../../config/defaultCategories';
import { createCategorySchema, updateCategorySchema } from './category.validation';

const slugify = (name: string): string =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export class CategoryService {
  static async ensureDefaults(): Promise<void> {
    await Category.bulkWrite(
      defaultCategories.map((name, sortOrder) => ({
        updateOne: {
          filter: { slug: slugify(name) },
          update: { $setOnInsert: { name, slug: slugify(name), active: true, sortOrder } },
          upsert: true
        }
      }))
    );
  }

  static async listActive() {
    return Category.find({ active: true }).sort({ sortOrder: 1, name: 1 }).lean();
  }

  static async listAll() {
    return Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  }

  static async create(data: unknown) {
    const parsed = createCategorySchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const slug = slugify(parsed.data.name);
    if (!slug) throw new Error('Category name must contain letters or numbers');
    return Category.create({
      name: parsed.data.name,
      slug,
      sortOrder: parsed.data.sortOrder ?? 0
    });
  }

  static async update(id: string, data: unknown) {
    const parsed = updateCategorySchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const update = { ...parsed.data };
    if (update.name) {
      const slug = slugify(update.name);
      if (!slug) throw new Error('Category name must contain letters or numbers');
      update.name = update.name.trim();
      Object.assign(update, { slug });
    }

    const category = await Category.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true
    });
    if (!category) throw new Error('Category not found');
    return category;
  }

  static async deactivate(id: string) {
    const category = await Category.findByIdAndUpdate(
      id,
      { $set: { active: false } },
      { new: true }
    );
    if (!category) throw new Error('Category not found');
    return category;
  }
}
