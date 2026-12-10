import React from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { formatINR } from '../lib/utils';

export interface CartDrawerItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartDrawerItem[];
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onCheckout
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-white dark:bg-zinc-900 h-full flex flex-col border-l border-zinc-200 dark:border-zinc-800 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Neighbor Cart"
      >
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-teal-600" />
            <h3 className="text-base font-black text-zinc-900 dark:text-zinc-50">
              Society Cart ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-12">
              Your society cart is empty. Browse neighbor listings to add items!
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-3 p-3 rounded-2xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs font-black text-teal-700 dark:text-teal-300 mt-0.5">
                    {formatINR(item.price * item.quantity)}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.productId)}
                  aria-label="Remove item"
                  className="p-1.5 text-zinc-400 hover:text-rose-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Items Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Society Platform Fee</span>
              <span className="text-emerald-600 font-bold">₹0 (Free)</span>
            </div>
            <div className="flex justify-between text-sm font-black text-zinc-900 dark:text-zinc-50 pt-1 border-t border-zinc-200 dark:border-zinc-800">
              <span>Total Payable</span>
              <span>{formatINR(subtotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={onCheckout}
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-xs font-black transition shadow-md"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};
