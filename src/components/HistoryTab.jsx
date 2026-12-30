import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Clock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import { formatINR, formatRelativeTime } from '../utils/geo';

export default function HistoryTab({ history }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'cash' | 'upi'

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter((item) => item.receivedType === filter);
  }, [history, filter]);

  const stats = useMemo(() => {
    const totalAmount = history.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const totalSwaps = history.length;
    const avgRating =
      totalSwaps > 0
        ? history.reduce((sum, item) => sum + (Number(item.ratingGiven) || 5), 0) /
          totalSwaps
        : 0;
    return { totalAmount, totalSwaps, avgRating };
  }, [history]);

  return (
    <div className="animate-fade-up mx-auto max-w-3xl px-4 py-6 pb-24 sm:px-6 lg:pb-12">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
            Recent History
          </h2>
          <p className="text-sm text-slate-500">
            OTP-verified Cash ↔ UPI exchanges saved locally
          </p>
        </div>

        {/* Filter Pills */}
        <div className="mt-3 inline-flex items-center gap-1 self-start rounded-full border border-[#E2E8F0] bg-white p-1 sm:mt-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'cash', label: 'Got Cash' },
            { id: 'upi', label: 'Got UPI' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filter === pill.id
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Total Swapped
          </p>
          <p className="tabular-nums mt-1 text-lg font-bold text-[#0F172A] sm:text-xl">
            {formatINR(stats.totalAmount)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Completed
          </p>
          <p className="tabular-nums mt-1 text-lg font-bold text-[#0F172A] sm:text-xl">
            {stats.totalSwaps}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Avg. Rating
          </p>
          <p className="tabular-nums mt-1 inline-flex items-center gap-1 text-lg font-bold text-[#0F172A] sm:text-xl">
            {stats.totalSwaps > 0 ? stats.avgRating.toFixed(1) : '—'}
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </p>
        </div>
      </div>

      {/* List */}
      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
            <Clock className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-[#0F172A]">
              No matching exchanges yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Complete an OTP-verified handover to see it logged here.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const gotCash = item.receivedType === 'cash';
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      item.peerAvatarColor || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.peerInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold text-[#0F172A]">
                        {item.peerName}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          gotCash
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'bg-emerald-50 text-[#059669]'
                        }`}
                      >
                        {gotCash ? (
                          <>
                            <Banknote className="h-3 w-3" />
                            Got Cash
                          </>
                        ) : (
                          <>
                            <Smartphone className="h-3 w-3" />
                            Got UPI
                          </>
                        )}
                      </span>
                      {item.otpVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          OTP Verified
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {item.spot}
                      </span>
                      <span>{formatRelativeTime(item.completedAt)}</span>
                    </div>

                    {item.tags?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-slate-500 ring-1 ring-[#E2E8F0]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E8F0]/70 pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <div className="tabular-nums text-lg font-bold text-[#0F172A]">
                      {formatINR(item.amount)}
                    </div>
                    {item.tip > 0 && (
                      <span className="tabular-nums text-[11px] font-medium text-amber-700">
                        +₹{item.tip} tip
                      </span>
                    )}
                  </div>
                  <div
                    className="inline-flex items-center gap-0.5 sm:mt-1"
                    aria-label={`Rated ${item.ratingGiven} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= item.ratingGiven
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
