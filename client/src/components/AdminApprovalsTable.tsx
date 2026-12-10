import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search, ShieldCheck, UserCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export interface PendingResidentAccount {
  id: string;
  fullName: string;
  email: string;
  block: string;
  flatNumber: string;
  requestedAt: string;
  inviteCode?: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface AdminApprovalsTableProps {
  accounts: PendingResidentAccount[];
  onApprove: (residentId: string) => Promise<void> | void;
  onReject: (residentId: string, reason: string) => Promise<void> | void;
}

export const AdminApprovalsTable: React.FC<AdminApprovalsTableProps> = ({
  accounts,
  onApprove,
  onReject
}) => {
  const [query, setQuery] = useState('');
  const [blockFilter, setBlockFilter] = useState('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const blocks = useMemo(() => {
    const unique = Array.from(new Set(accounts.map((a) => a.block))).sort();
    return ['ALL', ...unique];
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((item) => {
      const matchesBlock = blockFilter === 'ALL' || item.block === blockFilter;
      const matchesQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.flatNumber.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q);
      return matchesBlock && matchesQuery;
    });
  }, [accounts, blockFilter, query]);

  const pendingCount = useMemo(
    () => accounts.filter((item) => item.status === 'pending').length,
    [accounts]
  );

  const handleApprove = async (item: PendingResidentAccount) => {
    setBusyId(item.id);
    try {
      await onApprove(item.id);
      toast.success(`Approved ${item.fullName} (${item.block}-${item.flatNumber})`);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (item: PendingResidentAccount) => {
    setBusyId(item.id);
    try {
      await onReject(item.id, 'Unit details could not be verified by committee');
      toast.info(`Declined verification for ${item.fullName}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      aria-label="Resident Account Approvals"
      className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              Resident Verification Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {pendingCount} pending resident {pendingCount === 1 ? 'request' : 'requests'} awaiting
              approval
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or flat..."
              aria-label="Search pending residents"
              className="rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-800 focus:border-teal-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <select
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            aria-label="Filter by block"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-teal-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            {blocks.map((block) => (
              <option key={block} value={block}>
                {block === 'ALL' ? 'All Blocks' : `Block ${block}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-zinc-800">
          <UserCheck className="h-8 w-8 text-teal-600/70" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-zinc-300">
            No matching resident requests
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Adjust your search or block filter to inspect other units.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 text-xs uppercase tracking-wide text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2.5 pr-4">Resident</th>
                <th className="py-2.5 pr-4">Unit</th>
                <th className="py-2.5 pr-4">Invite Code</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900 dark:text-zinc-100">
                      {item.fullName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">{item.email}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-700 dark:text-zinc-300">
                    Block {item.block} · {item.flatNumber}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-zinc-400">
                    {item.inviteCode || 'DIRECT'}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : item.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {item.status === 'pending' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleApprove(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReject(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AdminApprovalsTable;
