import React from 'react';
import { Star, ShieldCheck } from 'lucide-react';

export interface VerifiedReviewItem {
  _id: string;
  rating: number;
  comment: string;
  badgesAwarded?: string[];
  buyer?: { name: string; block?: string };
  createdAt: string;
}

interface VerifiedReviewsListProps {
  reviews: VerifiedReviewItem[];
  averageRating?: number;
}

export const VerifiedReviewsList: React.FC<VerifiedReviewsListProps> = ({
  reviews,
  averageRating = 0
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black uppercase tracking-wider text-zinc-500">
          Verified Neighbor Reviews ({reviews.length})
        </h4>
        {reviews.length > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            {averageRating.toFixed(1)} / 5.0
          </span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="text-xs text-zinc-500 py-3">
          No verified neighbor reviews yet for this listing.
        </p>
      ) : (
        <div className="space-y-2.5">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
                  <span>{rev.buyer?.name || 'Verified Neighbor'}</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  {rev.buyer?.block && (
                    <span className="text-[10px] text-zinc-500 font-medium">
                      • {rev.buyer.block}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {rev.rating}
                </span>
              </div>
              {rev.comment && (
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {rev.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
