import React from 'react';
import { Sparkles, ShieldCheck, Truck } from 'lucide-react';
import { FeaturedVendorsSection, FeaturedVendor } from '../components/FeaturedVendorsSection';

interface CommunityHomePageProps {
  vendors: FeaturedVendor[];
  onBrowseCatalog: () => void;
  onSelectVendor: (vendorId: string) => void;
}

export const CommunityHomePage: React.FC<CommunityHomePageProps> = ({
  vendors,
  onBrowseCatalog,
  onSelectVendor
}) => {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 text-white p-6 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="max-w-2xl space-y-4 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Green Meadows Gated Marketplace
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Fresh home bakes, pre-loved finds & neighbor skills—inside your gates.
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 leading-relaxed">
            Zero middleman fees. Verified flat owners only. Pick up at Gate 1 Clubhouse or request
            direct doorstep drop.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs transition shadow-md"
            >
              Explore Community Catalog
            </button>
            <div className="flex items-center gap-4 text-[11px] text-teal-100 font-semibold">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" /> Door Privacy Protected
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-amber-300" /> Same-Day Society Runs
              </span>
            </div>
          </div>
        </div>
      </section>

      <FeaturedVendorsSection vendors={vendors} onSelectVendor={onSelectVendor} />
    </div>
  );
};
