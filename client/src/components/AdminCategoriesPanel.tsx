import React, { useEffect, useState } from 'react';
import { adminAPI, ICategory } from '../lib/api';
import { toast } from 'sonner';

export const AdminCategoriesPanel: React.FC = () => {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [name, setName] = useState('');
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});

  const loadCategories = async () => {
    try {
      const response = await adminAPI.listCategories();
      setCategories(response.data.data);
      setDraftNames(
        Object.fromEntries(response.data.data.map((category) => [category._id, category.name]))
      );
    } catch (error) {
      console.error('Failed to load category settings', error);
      toast.error('Unable to load categories');
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const createCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await adminAPI.createCategory({ name: name.trim(), sortOrder: categories.length });
      setName('');
      await loadCategories();
      toast.success('Category created');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to create category');
    }
  };

  const saveCategory = async (category: ICategory) => {
    const updatedName = (draftNames[category._id] || '').trim();
    if (!updatedName || updatedName === category.name) return;
    try {
      await adminAPI.updateCategory(category._id, { name: updatedName });
      await loadCategories();
      toast.success('Category updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update category');
    }
  };

  const setCategoryActive = async (category: ICategory, active: boolean) => {
    try {
      if (active) await adminAPI.updateCategory(category._id, { active: true });
      else await adminAPI.deleteCategory(category._id);
      await loadCategories();
      toast.success(active ? 'Category restored' : 'Category deactivated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update category');
    }
  };

  return (
    <div className="space-y-5 p-5">
      <form onSubmit={createCategory} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
          maxLength={60}
          placeholder="New category name"
          className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        />
        <button
          type="submit"
          className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white"
        >
          Add category
        </button>
      </form>

      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {categories.map((category) => (
          <div
            key={category._id}
            className="flex flex-col items-start gap-3 py-3 sm:flex-row sm:items-center"
          >
            <input
              value={draftNames[category._id] ?? category.name}
              onChange={(event) =>
                setDraftNames((current) => ({ ...current, [category._id]: event.target.value }))
              }
              maxLength={60}
              className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
              aria-label={`Category name: ${category.name}`}
            />
            <span
              className={`text-xs font-semibold ${category.active ? 'text-emerald-600' : 'text-zinc-400'}`}
            >
              {category.active ? 'Active' : 'Inactive'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => saveCategory(category)}
                disabled={(draftNames[category._id] || category.name).trim() === category.name}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-zinc-700"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setCategoryActive(category, !category.active)}
                className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-bold text-rose-600"
              >
                {category.active ? 'Deactivate' : 'Restore'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
