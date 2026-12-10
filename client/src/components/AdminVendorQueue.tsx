import React, { useMemo, useState } from 'react';
import { AlertTriangle, BadgeCheck, Ban, RotateCcw, Store } from 'lucide-react';
import { toast } from 'sonner';

export interface VendorModerationItem {
  id: string;
  storeName: string;
  ownerName: string;
  unitLabel: string;
  category: string;
  verificationStatus: 'pending' | 'verified' | 'suspended';
  activeListings: number;
  rating: number;
}

interface AdminVendorQueueProps {
  vendors: VendorModerationItem[];
  onVerify: (vendorId: string) => Promise<void> | void;
  onSuspend: (vendorId: string, reason: string) => Promise<void> | void;
  onReinstate: (vendorId: string) => Promise<void> | void;
}

export const AdminVendorQueue: React.FC<AdminVendorQueueProps> = ({
  vendors,
  onVerify,
  onSuspend,
  onReinstate
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'suspended'>('all');
  const [suspendReason, setSuspendReason] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleVendors = useMemo(
    () => (filter === 'all' ? vendors : vendors.filter((v) => v.verificationStatus === filter)),
    [vendors, filter]
  );

  const handleAction = async (
    vendor: VendorModerationItem,
    action: 'verify' | 'suspend' | 'reinstate'
  ) => {
    setBusyId(vendor.id);
    try {
      if (action === 'verify') {
        await onVerify(vendor.id);
        toast.success(`Verified storefront "${vendor.storeName}"`);
      } else if (action === 'suspend') {
        const reason =
          suspendReason[vendor.id]?.trim() || 'Policy review required by society committee';
        await onSuspend(vendor.id, reason);
        toast.warning(`Suspended "${vendor.storeName}"`);
      } else {
        await onReinstate(vendor.id);
        toast.success(`Reinstated "${vendor.storeName}"`);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      aria-label="Vendor Verification and Moderation"
      className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              Vendor Verification & Storefront Controls
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Approve new resident storefronts or temporarily suspend non-compliant listings
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pending', 'verified', 'suspended'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                filter === tab
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {visibleVendors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
            No storefronts match the selected filter.
          </div>
        ) : (
          visibleVendors.map((vendor) => (
            <div
              key={vendor.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-zinc-100">
                    {vendor.storeName}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                      vendor.verificationStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : vendor.verificationStatus === 'suspended'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {vendor.verificationStatus}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                  {vendor.ownerName} ({vendor.unitLabel}) · {vendor.category} ·{' '}
                  {vendor.activeListings} listings · {vendor.rating.toFixed(1)}★
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {vendor.verificationStatus !== 'suspended' && (
                  <input
                    type="text"
                    value={suspendReason[vendor.id] ?? ''}
                    onChange={(e) =>
                      setSuspendReason((prev) => ({ ...prev, [vendor.id]: e.target.value }))
                    }
                    placeholder="Suspension note (optional)"
                    aria-label={`Suspension reason for ${vendor.storeName}`}
                    className="w-44 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  />
                )}

                {vendor.verificationStatus === 'pending' && (
                  <button
                    type="button"
                    disabled={busyId === vendor.id}
                    onClick={() => handleAction(vendor, 'verify')}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-50"
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verify
                  </button>
                )}

                {vendor.verificationStatus !== 'suspended' ? (
                  <button
                    type="button"
                    disabled={busyId === vendor.id}
                    onClick={() => handleAction(vendor, 'suspend')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === vendor.id}
                    onClick={() => handleAction(vendor, 'reinstate')}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reinstate
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>Suspended storefronts are immediately hidden from resident catalog search.</span>
      </div>
    </section>
  );
};

export default AdminVendorQueue;
