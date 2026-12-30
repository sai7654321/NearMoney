import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  BadgeCheck,
  Banknote,
  Clock,
  MapPin,
  Navigation,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { formatDistance, formatINR, formatRelativeTime } from '../utils/geo';

export default function PersonDetailModal({
  request,
  distanceMeters,
  onClose,
  onAccept,
  onDeleteMine,
}) {
  useEffect(() => {
    if (!request) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [request, onClose]);

  if (!request) return null;

  const isNeedsCash = request.type === 'need_cash';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-detail-name"
    >
      <div
        className="animate-fade-up w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1.5 w-10 rounded-full bg-slate-200" />
        </div>

        {/* Soft tinted profile header */}
        <div
          className={`relative px-6 pb-5 pt-5 ${
            isNeedsCash
              ? 'bg-gradient-to-b from-blue-50/90 to-white'
              : 'bg-gradient-to-b from-emerald-50/90 to-white'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile details"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-slate-500 shadow-xs transition hover:bg-white hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div
                className={`h-18 w-18 overflow-hidden rounded-full border-4 border-white shadow-md ring-2 ${
                  isNeedsCash ? 'ring-[#2563EB]/60' : 'ring-[#10B981]/60'
                }`}
              >
                <ProfileAvatar seed={request.id} />
              </div>
              {request.verified && (
                <span
                  className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-xs"
                  title="Verified peer"
                >
                  <BadgeCheck className="h-6 w-6 fill-[#2563EB] text-white" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="person-detail-name"
                  className="text-xl font-bold tracking-tight text-[#0F172A]"
                >
                  {request.name}
                </h2>
                {request.isMine && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    Your Post
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-bold text-[#0F172A] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {request.rating.toFixed(1)}
                </span>
                <span className="text-slate-300">•</span>
                <span className="tabular-nums">
                  {request.completedSwaps} swaps completed
                </span>
              </div>

              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    isNeedsCash
                      ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                      : 'border-emerald-200 bg-emerald-50 text-[#059669]'
                  }`}
                >
                  {isNeedsCash ? (
                    <>
                      <Banknote className="h-3.5 w-3.5" />
                      I need cash · Offers UPI
                    </>
                  ) : (
                    <>
                      <Smartphone className="h-3.5 w-3.5" />
                      I need UPI · Offers Cash
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Details Body */}
        <div className="space-y-4 px-6 pb-6">
          {/* Amount & Exchange Direction */}
          <div className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Swap Amount
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="tabular-nums text-3xl font-bold tracking-tight text-[#0F172A]">
                  {formatINR(request.amount)}
                </span>
                {request.tip > 0 && (
                  <span className="tabular-nums rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    +{formatINR(request.tip)} tip
                  </span>
                )}
              </div>
            </div>

            {!request.isMine && (
              <div className="text-right text-xs text-slate-500">
                <p className="font-semibold text-[#0F172A]">
                  {isNeedsCash ? 'Give Cash' : 'Pay UPI'}
                </p>
                <p>↓</p>
                <p className="font-semibold text-[#0F172A]">
                  {isNeedsCash ? 'Receive UPI' : 'Receive Cash'}
                </p>
              </div>
            )}
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Navigation className="h-3 w-3" />
                Distance
              </span>
              <p className="tabular-nums mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatDistance(distanceMeters)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Clock className="h-3 w-3" />
                Posted
              </span>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatRelativeTime(request.createdAt)}
              </p>
            </div>
          </div>

          {/* Safe Meeting Spot */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Suggested Public Safe Spot
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {request.spot}
              </p>
            </div>
          </div>

          {/* Note */}
          {request.note && (
            <div className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-slate-600">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Note from {request.name}
              </span>
              “{request.note}”
            </div>
          )}

          {/* Safety strip */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Meet in public and verify the exchange before confirming the 4-digit
              OTP.
            </span>
          </div>

          {/* Action CTA */}
          {request.isMine ? (
            <button
              type="button"
              onClick={() => {
                onDeleteMine(request.id);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
              Remove My Post
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onAccept(request);
                onClose();
              }}
              className={`w-full rounded-2xl py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] ${
                isNeedsCash
                  ? 'bg-[#2563EB] hover:bg-blue-700 shadow-blue-500/25'
                  : 'bg-[#10B981] hover:bg-emerald-600 shadow-emerald-500/25'
              }`}
            >
              Accept Match with {request.name}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
