import React, { useCallback, useEffect, useState } from 'react';
import { IOffer } from '../types';
import { offersAPI } from '../lib/api';
import { CheckoutModal } from '../components/CheckoutModal';
import { useAuthStore } from '../stores/useAuthStore';
import { formatINR } from '../lib/utils';
import { toast } from 'sonner';

interface OffersPageProps {
  onNavigateToOrders: () => void;
}

export const OffersPage: React.FC<OffersPageProps> = ({ onNavigateToOrders }) => {
  const { user } = useAuthStore();
  const [offers, setOffers] = useState<IOffer[]>([]);
  const [counterAmounts, setCounterAmounts] = useState<Record<string, string>>({});
  const [checkoutOffer, setCheckoutOffer] = useState<IOffer | null>(null);

  const loadOffers = useCallback(async () => {
    try {
      const response = await offersAPI.list();
      setOffers(response.data.data);
      setCounterAmounts((current) => {
        const next = { ...current };
        response.data.data.forEach((offer) => {
          if (!next[offer._id])
            next[offer._id] = String(Math.min(offer.amount + 1, offer.product.price));
        });
        return next;
      });
    } catch (error) {
      console.error('Failed to load offers', error);
      toast.error('Unable to load your offers');
    }
  }, []);

  useEffect(() => {
    void loadOffers();
  }, [loadOffers]);

  const respond = async (offer: IOffer, action: 'accept' | 'reject' | 'withdraw' | 'counter') => {
    try {
      if (action === 'counter') {
        await offersAPI.respond(offer._id, {
          action,
          amount: Number(counterAmounts[offer._id])
        });
      } else {
        await offersAPI.respond(offer._id, { action });
      }
      await loadOffers();
      toast.success(
        action === 'accept'
          ? 'Offer accepted'
          : action === 'counter'
            ? 'Counteroffer sent'
            : action === 'withdraw'
              ? 'Offer withdrawn'
              : 'Offer declined'
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update offer');
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-24">
      <header>
        <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
          Offers & counteroffers
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Negotiate directly with verified neighbors.</p>
      </header>

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
          You do not have any offers yet.
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => {
            const isBuyer = offer.buyer._id === user._id;
            const isSeller = offer.seller._id === user._id;
            const canRespond =
              offer.status === 'pending' && (isBuyer || isSeller) && offer.lastActor !== user._id;
            const canWithdraw = offer.status === 'pending' && isBuyer;
            const offerProduct = offer.product;

            return (
              <article
                key={offer._id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={offerProduct.images[0]}
                    alt=""
                    className="h-16 w-20 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-bold text-zinc-900 dark:text-zinc-100">
                      {offerProduct.title}
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {isBuyer ? 'Seller' : 'Buyer'}:{' '}
                      {isBuyer ? offer.seller.name : offer.buyer.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Listing {formatINR(offerProduct.price)} · Current offer{' '}
                      <strong className="text-teal-700 dark:text-teal-300">
                        {formatINR(offer.amount)}
                      </strong>
                      {offer.acceptedAmount !== undefined &&
                        ` · Accepted ${formatINR(offer.acceptedAmount)}`}
                    </p>
                  </div>
                  <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold capitalize dark:bg-zinc-800">
                    {offer.status}
                  </span>
                </div>

                {offer.timeline.length > 0 && (
                  <ol className="mt-4 space-y-1 border-l-2 border-zinc-200 pl-3 text-xs dark:border-zinc-700">
                    {offer.timeline.map((turn, index) => (
                      <li key={`${offer._id}-${index}`} className="text-zinc-500">
                        {turn.action === 'offer' || turn.action === 'counter'
                          ? `${turn.action === 'offer' ? 'Offer' : 'Counteroffer'}: ${formatINR(turn.amount)}`
                          : `Offer ${turn.action}ed`}
                        {turn.message ? ` — ${turn.message}` : ''}
                      </li>
                    ))}
                  </ol>
                )}

                {canRespond && (
                  <div className="mt-4 flex flex-wrap items-end gap-2">
                    <button
                      type="button"
                      onClick={() => respond(offer, 'accept')}
                      className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(offer, 'reject')}
                      className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700"
                    >
                      Decline
                    </button>
                    <label className="text-xs font-semibold text-zinc-500">
                      Counteroffer
                      <input
                        type="number"
                        min="0.01"
                        max={offerProduct.price}
                        step="0.01"
                        value={counterAmounts[offer._id] || ''}
                        onChange={(event) =>
                          setCounterAmounts((current) => ({
                            ...current,
                            [offer._id]: event.target.value
                          }))
                        }
                        className="ml-2 w-28 rounded-lg border border-zinc-300 bg-transparent px-2 py-1.5 dark:border-zinc-700"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => respond(offer, 'counter')}
                      className="rounded-lg border border-amber-400 px-3 py-2 text-xs font-bold text-amber-800 dark:text-amber-300"
                    >
                      Send counter
                    </button>
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  {canWithdraw && (
                    <button
                      type="button"
                      onClick={() => respond(offer, 'withdraw')}
                      className="text-xs font-semibold text-zinc-500 underline"
                    >
                      Withdraw offer
                    </button>
                  )}
                  {isBuyer && offer.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => setCheckoutOffer(offer)}
                      className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white"
                    >
                      Continue to checkout
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {checkoutOffer && (
        <CheckoutModal
          product={checkoutOffer.product}
          offerId={checkoutOffer._id}
          negotiatedAmount={checkoutOffer.acceptedAmount}
          onClose={() => setCheckoutOffer(null)}
          onSuccess={() => {
            setCheckoutOffer(null);
            void loadOffers();
            onNavigateToOrders();
          }}
        />
      )}
    </div>
  );
};
