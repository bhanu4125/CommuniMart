import React, { useState } from 'react';
import { Check, Edit3 } from 'lucide-react';
import { IProduct } from '../types';
import { formatINR } from '../lib/utils';

export type InventoryProduct = IProduct & { stock?: number };

interface VendorInventoryTableProps {
  products: InventoryProduct[];
  onUpdateStock: (productId: string, nextStock: number) => Promise<void> | void;
}

export const VendorInventoryTable: React.FC<VendorInventoryTableProps> = ({
  products,
  onUpdateStock
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStock, setDraftStock] = useState<string>('1');

  const beginEdit = (product: InventoryProduct) => {
    setEditingId(product._id);
    setDraftStock(
      String(typeof product.stock === 'number' ? product.stock : product.available ? 1 : 0)
    );
  };

  const commitEdit = async (productId: string) => {
    const parsed = Math.max(0, Math.floor(Number(draftStock) || 0));
    await onUpdateStock(productId, parsed);
    setEditingId(null);
  };

  return (
    <div className="glass-card rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-zinc-50 dark:bg-zinc-900/80 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
          <tr>
            <th className="px-4 py-3 font-bold">Listing</th>
            <th className="px-4 py-3 font-bold">Category</th>
            <th className="px-4 py-3 font-bold">Price</th>
            <th className="px-4 py-3 font-bold">Stock</th>
            <th className="px-4 py-3 font-bold text-right">Quick Edit</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {products.map((product) => {
            const currentStock =
              typeof product.stock === 'number' ? product.stock : product.available ? 1 : 0;
            const isEditing = editingId === product._id;

            return (
              <tr key={product._id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                <td className="px-4 py-3 font-bold text-zinc-900 dark:text-zinc-100">
                  {product.title}
                </td>
                <td className="px-4 py-3 text-zinc-500">{product.category}</td>
                <td className="px-4 py-3 font-bold text-teal-700 dark:text-teal-300">
                  {formatINR(product.price)}
                </td>
                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="number"
                      min={0}
                      value={draftStock}
                      onChange={(e) => setDraftStock(e.target.value)}
                      className="w-20 px-2 py-1 rounded-lg border border-teal-500 bg-white dark:bg-zinc-900 font-bold"
                    />
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        currentStock === 0
                          ? 'bg-rose-100 text-rose-700'
                          : currentStock <= 2
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {currentStock} units
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => commitEdit(product._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => beginEdit(product)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold hover:border-teal-500"
                    >
                      <Edit3 className="w-3 h-3" />
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
