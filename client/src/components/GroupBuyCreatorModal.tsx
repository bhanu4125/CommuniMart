import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { IProduct } from '../types';

export interface GroupBuyCampaignPayload {
  productId: string;
  title: string;
  targetUnits: number;
  discountPercent: number;
  hoursOpen: number;
}

interface GroupBuyCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: IProduct[];
  onCreate: (payload: GroupBuyCampaignPayload) => Promise<void> | void;
}

export const GroupBuyCreatorModal: React.FC<GroupBuyCreatorModalProps> = ({
  isOpen,
  onClose,
  products,
  onCreate
}) => {
  const [productId, setProductId] = useState(products[0]?._id || '');
  const [title, setTitle] = useState('');
  const [targetUnits, setTargetUnits] = useState('10');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [hoursOpen, setHoursOpen] = useState('48');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreate({
      productId: productId || products[0]?._id || '',
      title: title.trim(),
      targetUnits: Math.max(2, Number(targetUnits) || 10),
      discountPercent: Math.min(70, Math.max(1, Number(discountPercent) || 15)),
      hoursOpen: Math.max(1, Number(hoursOpen) || 48)
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Create Group-Buy Campaign"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Launch Society Group-Buy
          </h3>
          <button type="button" onClick={onClose} aria-label="Close modal">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="w-full text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-semibold"
        >
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Campaign headline (e.g. Sunday Sourdough Bulk Pool)"
          className="w-full text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
        />

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
              Target Units
            </label>
            <input
              type="number"
              min={2}
              value={targetUnits}
              onChange={(e) => setTargetUnits(e.target.value)}
              className="w-full text-xs px-2.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
              Discount %
            </label>
            <input
              type="number"
              min={1}
              max={70}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className="w-full text-xs px-2.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
              Hours Open
            </label>
            <input
              type="number"
              min={1}
              value={hoursOpen}
              onChange={(e) => setHoursOpen(e.target.value)}
              className="w-full text-xs px-2.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black transition"
        >
          Launch Group-Buy Pool
        </button>
      </form>
    </div>
  );
};
