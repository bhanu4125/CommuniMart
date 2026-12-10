import React from 'react';
import { ArrowRight } from 'lucide-react';
import { IOrder, OrderStatus } from '../types';
import { formatINR } from '../lib/utils';

interface OrderFulfillmentBoardProps {
  orders: IOrder[];
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

const COLUMNS: Array<{ status: OrderStatus; nextStatus?: OrderStatus; cta?: string }> = [
  { status: 'Requested', nextStatus: 'Accepted by Neighbor', cta: 'Accept Order' },
  { status: 'Accepted by Neighbor', nextStatus: 'Ready for Handover', cta: 'Mark Ready' },
  { status: 'Ready for Handover', nextStatus: 'Completed', cta: 'Complete Handover' }
];

export const OrderFulfillmentBoard: React.FC<OrderFulfillmentBoardProps> = ({
  orders,
  onAdvanceStatus
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((col) => {
        const columnOrders = orders.filter((order) => order.status === col.status);
        return (
          <div
            key={col.status}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                {col.status}
              </h4>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                {columnOrders.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {columnOrders.length === 0 ? (
                <p className="text-[11px] text-zinc-400 py-4 text-center">
                  No orders in this stage
                </p>
              ) : (
                columnOrders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-xl bg-white dark:bg-zinc-900 p-3 border border-zinc-200/80 dark:border-zinc-800 space-y-2 shadow-xs"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {order.product?.title || 'Community Item'}
                      </span>
                      <span className="font-black text-teal-700 dark:text-teal-300 ml-2">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Buyer: {order.buyer?.name || 'Neighbor'} • {order.handoverOption}
                    </p>
                    {col.nextStatus && col.cta && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStatus(order._id, col.nextStatus!)}
                        className="w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold transition"
                      >
                        <span>{col.cta}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
