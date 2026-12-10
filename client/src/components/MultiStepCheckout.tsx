import React, { useState } from 'react';
import { Clock, MapPin, CreditCard, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { HandoverOption, PaymentMethod } from '../types';
import { formatINR } from '../lib/utils';

export type CheckoutSlot = 'morning' | 'evening';

export interface MultiStepCheckoutPayload {
  slot: CheckoutSlot;
  handoverOption: HandoverOption;
  paymentMethod: PaymentMethod;
  handoverNote: string;
}

interface MultiStepCheckoutProps {
  totalAmount: number;
  onConfirm: (payload: MultiStepCheckoutPayload) => Promise<void> | void;
}

export const MultiStepCheckout: React.FC<MultiStepCheckoutProps> = ({ totalAmount, onConfirm }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [slot, setSlot] = useState<CheckoutSlot>('evening');
  const [handoverOption, setHandoverOption] = useState<HandoverOption>('Doorstep Delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('direct_upi');
  const [handoverNote, setHandoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm({ slot, handoverOption, paymentMethod, handoverNote });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl p-6 max-w-xl mx-auto space-y-5 border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between text-xs font-bold">
        {[
          { num: 1, label: 'Slot', Icon: Clock },
          { num: 2, label: 'Handover', Icon: MapPin },
          { num: 3, label: 'Payment', Icon: CreditCard }
        ].map(({ num, label, Icon }) => (
          <div
            key={num}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${
              step === num
                ? 'bg-teal-600 text-white'
                : step > num
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
            }`}
          >
            {step > num ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Icon className="w-3.5 h-3.5" />
            )}
            <span>{label}</span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-50">
            1. Select Community Delivery Run
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'morning' as const, title: 'Morning Run', desc: '7:30 AM – 10:00 AM' },
              { id: 'evening' as const, title: 'Evening Run', desc: '5:30 PM – 8:30 PM' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlot(s.id)}
                className={`p-3.5 rounded-2xl border text-left transition ${
                  slot === s.id
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 ring-2 ring-teal-500/20'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{s.title}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">{s.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-50">
            2. Choose Gate / Doorstep Handover
          </h3>
          <div className="space-y-2">
            {(
              [
                'Doorstep Delivery',
                'Club House / Security Gate Drop-box',
                'Direct Pickup from Seller Flat'
              ] as HandoverOption[]
            ).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setHandoverOption(opt)}
                className={`w-full p-3 rounded-2xl border text-left text-xs font-bold transition ${
                  handoverOption === opt
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-200'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={handoverNote}
            onChange={(e) => setHandoverNote(e.target.value)}
            placeholder="Optional gate/intercom instructions..."
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
          />
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-50">
            3. Confirm Payment ({formatINR(totalAmount)})
          </h3>
          <div className="space-y-2">
            {(
              [
                { id: 'direct_upi', label: 'Direct Neighbor UPI QR (Zero Fee)' },
                { id: 'cash_on_handover', label: 'Cash on Handover' },
                { id: 'society_escrow', label: 'Society Escrow Hold' }
              ] as const
            ).map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => setPaymentMethod(pm.id)}
                className={`w-full p-3 rounded-2xl border text-left text-xs font-bold transition ${
                  paymentMethod === pm.id
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-200'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {pm.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-zinc-600 disabled:opacity-40"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
          >
            Continue
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-black shadow-md"
          >
            {submitting ? 'Placing Order...' : `Confirm Order • ${formatINR(totalAmount)}`}
          </button>
        )}
      </div>
    </div>
  );
};
