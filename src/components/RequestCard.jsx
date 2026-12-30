import React from 'react';
import {
  BadgeCheck,
  Banknote,
  MapPin,
  Navigation,
  Smartphone,
  Star,
  Trash2,
} from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { formatDistance, formatINR, formatRelativeTime } from '../utils/geo';

export default function RequestCard({
  request,
  distanceMeters,
  isSelected,
  isMatchingMode,
  onSelect,
  onAccept,
  onDeleteMine,
}) {
  const isNeedsCash = request.type === 'need_cash';

  const selectedRing = isSelected
    ? isNeedsCash
      ? 'border-[#2563EB] ring-2 ring-blue-500/25 shadow-md'
      : 'border-[#10B981] ring-2 ring-emerald-500/25 shadow-md'
    : 'border-[#E2E8F0] hover:border-slate-300 hover:shadow-md';

  const badgeStyle = isNeedsCash
    ? 'bg-blue-50 text-[#2563EB] border-blue-200/70'
    : 'bg-emerald-50 text-[#059669] border-emerald-200/70';

  const buttonStyle = isNeedsCash
    ? 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20'
    : 'bg-[#10B981] hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20';

  return (
    <article
      id={`request-card-${request.id}`}
      onClick={() => onSelect(request.id)}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-3.5 transition-all duration-200 sm:p-4 ${selectedRing}`}
    >
      {/* Top Row: User Info + Amount */}
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <div className="relative shrink-0">
            <div className="h-10 w-10 overflow-hidden rounded-full border border-[#E2E8F0] shadow-xs sm:h-11 sm:w-11">
              <ProfileAvatar seed={request.id} />
            </div>
            {request.verified && (
              <span
                className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white"
                title="Verified peer"
              >
                <BadgeCheck className="h-4 w-4 fill-[#2563EB] text-white" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-[15px] font-semibold text-[#0F172A]">
                {request.name}
              </h3>
              {request.isMine && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                  You
                </span>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#0F172A] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {request.rating.toFixed(1)}
              </span>
              <span className="text-slate-300">•</span>
              <span className="tabular-nums">{request.completedSwaps} swaps</span>
              <span className="text-slate-300">•</span>
              <span>{formatRelativeTime(request.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Right: Amount */}
        <div className="shrink-0 text-right">
          <div className="tabular-nums text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
            {formatINR(request.amount)}
          </div>
          {request.tip > 0 ? (
            <span className="mt-0.5 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/80 tabular-nums">
              +{formatINR(request.tip)} tip
            </span>
          ) : (
            <span className="text-[11px] font-medium text-slate-400">No tip</span>
          )}
        </div>
      </div>

      {/* Type + Distance Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badgeStyle}`}
        >
          {isNeedsCash ? (
            <>
              <Banknote className="h-3.5 w-3.5" />
              Needs Cash · Offers UPI
            </>
          ) : (
            <>
              <Smartphone className="h-3.5 w-3.5" />
              Needs UPI · Offers Cash
            </>
          )}
        </span>

        <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-slate-600 tabular-nums">
          <Navigation className="h-3 w-3 text-slate-400" />
          {formatDistance(distanceMeters)}
        </span>
      </div>

      {/* Suggested Safe Meeting Spot */}
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs text-slate-600">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">
          <span className="font-medium text-slate-500">Safe spot:</span>{' '}
          <span className="font-semibold text-[#0F172A]">{request.spot}</span>
        </span>
      </div>

      {request.note && (
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          “{request.note}”
        </p>
      )}

      {/* Action Footer */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E2E8F0]/70 pt-3">
        {request.isMine ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live on nearby radar
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteMine(request.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Post
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-slate-500">
              {isMatchingMode ? (
                isNeedsCash ? (
                  <>You give <strong className="text-[#0F172A]">Cash</strong> → Get <strong className="text-[#0F172A]">UPI</strong></>
                ) : (
                  <>You pay <strong className="text-[#0F172A]">UPI</strong> → Get <strong className="text-[#0F172A]">Cash</strong></>
                )
              ) : (
                <span className="text-slate-400">Same side as your current mode</span>
              )}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAccept(request);
              }}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-all active:scale-[0.98] sm:text-sm ${buttonStyle}`}
            >
              Accept Match
            </button>
          </>
        )}
      </div>
    </article>
  );
}
