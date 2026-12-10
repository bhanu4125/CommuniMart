import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { OrderStatus } from '../types';

export interface TimelineEntry {
  status: OrderStatus;
  timestamp: string | Date;
  note?: string;
}

interface OrderTimelineTrackerProps {
  currentStatus: OrderStatus;
  timeline: TimelineEntry[];
}

const ORDERED_STAGES: OrderStatus[] = [
  'Requested',
  'Accepted by Neighbor',
  'Ready for Handover',
  'Completed'
];

export const OrderTimelineTracker: React.FC<OrderTimelineTrackerProps> = ({
  currentStatus,
  timeline
}) => {
  const currentIdx = ORDERED_STAGES.indexOf(currentStatus);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        {ORDERED_STAGES.map((stage, idx) => {
          const isReached = currentStatus !== 'Cancelled' && idx <= currentIdx;
          return (
            <div key={stage} className="flex-1 flex flex-col items-center text-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  isReached
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                }`}
              >
                {isReached ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
              </div>
              <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-400 mt-1">
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      {timeline.length > 0 && (
        <ul className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          {timeline.map((entry, idx) => (
            <li key={idx} className="flex items-start justify-between text-[11px] text-zinc-500">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {entry.status}
                {entry.note ? ` — ${entry.note}` : ''}
              </span>
              <span className="shrink-0 ml-2 font-mono text-[10px]">
                {new Date(entry.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
