import React from 'react';
import { Star, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';

export interface FeaturedVendor {
  _id: string;
  name: string;
  block: string;
  specialty: string;
  rating: number;
  ratingCount: number;
  activeListingsCount: number;
}

interface FeaturedVendorsSectionProps {
  vendors: FeaturedVendor[];
  onSelectVendor: (vendorId: string) => void;
}

export const FeaturedVendorsSection: React.FC<FeaturedVendorsSectionProps> = ({
  vendors,
  onSelectVendor
}) => {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-zinc-900 dark:text-zinc-50">
            Featured Neighbor Storefronts
          </h2>
          <p className="text-xs text-zinc-500">
            Verified home chefs, hobbyists, and trusted sellers in your society
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {vendors.map((vendor) => (
          <button
            key={vendor._id}
            type="button"
            onClick={() => onSelectVendor(vendor._id)}
            className="glass-card rounded-2xl p-4 text-left hover:shadow-glass-hover transition group border border-zinc-200/80 dark:border-zinc-800/80"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-100 group-hover:text-teal-600 transition">
                    {vendor.name}
                  </h3>
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">{vendor.specialty}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                {vendor.rating.toFixed(1)}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1 font-semibold">
                <MapPin className="w-3 h-3 text-teal-600" />
                {vendor.block}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300">
                {vendor.activeListingsCount} listings
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
