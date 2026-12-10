import React, { useState } from 'react';
import { Megaphone, Pin, Send } from 'lucide-react';
import { toast } from 'sonner';

export type NoticeSeverity = 'info' | 'warning' | 'urgent';

export interface SocietyNoticePayload {
  title: string;
  body: string;
  severity: NoticeSeverity;
  targetBlock: string;
  pinned: boolean;
}

interface AdminNoticeComposerProps {
  blocks: string[];
  onPublish: (notice: SocietyNoticePayload) => Promise<void> | void;
}

export const AdminNoticeComposer: React.FC<AdminNoticeComposerProps> = ({ blocks, onPublish }) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [severity, setSeverity] = useState<NoticeSeverity>('info');
  const [targetBlock, setTargetBlock] = useState('ALL');
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (trimmedTitle.length < 4 || trimmedBody.length < 10) {
      toast.error('Please enter a clear title (4+ chars) and announcement message (10+ chars).');
      return;
    }

    setSubmitting(true);
    try {
      await onPublish({
        title: trimmedTitle,
        body: trimmedBody,
        severity,
        targetBlock,
        pinned
      });
      toast.success('Society announcement published');
      setTitle('');
      setBody('');
      setPinned(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Society Announcement Composer"
      className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          <Megaphone className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
            Platform Notice Composer
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Broadcast society-wide alerts, gate drop-box schedules, or urgent vendor updates
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="notice-title"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Announcement Title
            </label>
            <input
              id="notice-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gate 2 Drop-box Maintenance Today 4–6 PM"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="notice-target-block"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Audience
            </label>
            <select
              id="notice-target-block"
              value={targetBlock}
              onChange={(e) => setTargetBlock(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-teal-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <option value="ALL">All Residents</option>
              {blocks.map((block) => (
                <option key={block} value={block}>
                  Block {block} Only
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="notice-body"
            className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
          >
            Message
          </label>
          <textarea
            id="notice-body"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share clear handover instructions, timings, or committee contact details..."
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(['info', 'warning', 'urgent'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverity(level)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                  severity === level
                    ? level === 'urgent'
                      ? 'bg-rose-600 text-white'
                      : level === 'warning'
                        ? 'bg-amber-500 text-white'
                        : 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {level}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPinned((prev) => !prev)}
              aria-pressed={pinned}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                pinned
                  ? 'border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  : 'border-slate-200 text-slate-600 dark:border-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              {pinned ? 'Pinned' : 'Pin Notice'}
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-800 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Publishing...' : 'Publish Announcement'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default AdminNoticeComposer;
