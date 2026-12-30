import React, { useMemo } from 'react';
import { BadgeCheck } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { USER_HUB, formatINR } from '../utils/geo';

// Cleanly separated clock-face orbital coordinates (%) so speech bubbles never collide
const RADAR_SLOTS = [
  { left: 24, top: 26 },
  { left: 76, top: 26 },
  { left: 24, top: 74 },
  { left: 76, top: 74 },
  { left: 50, top: 13 },
  { left: 50, top: 85 },
];

export default function NearbyRadarView({
  requests,
  mode,
  radius,
  selectedId,
  onSelectProfile,
  showAllPins,
  className = '',
}) {
  const isCashMode = mode === 'need_cash';
  const desiredPeerType = isCashMode ? 'need_upi' : 'need_cash';
  const accentHex = isCashMode ? '#2563EB' : '#10B981';
  const accentSoft = isCashMode ? 'rgba(37, 99, 235, 0.13)' : 'rgba(16, 185, 129, 0.14)';

  const radiusLabel = radius < 1000 ? `${radius} m` : `${radius / 1000} km`;

  // Prioritize matching peers & user's own post so the best 6 show cleanly with zero overlap
  const slottedRequests = useMemo(() => {
    const prioritized = [...requests].sort((a, b) => {
      const aScore = a.isMine ? 0 : a.type === desiredPeerType ? 1 : 2;
      const bScore = b.isMine ? 0 : b.type === desiredPeerType ? 1 : 2;
      if (aScore !== bScore) return aScore - bScore;
      return (a.distanceMeters || 0) - (b.distanceMeters || 0);
    });
    return prioritized.slice(0, RADAR_SLOTS.length).map((req, idx) => ({
      req,
      slot: RADAR_SLOTS[idx],
    }));
  }, [requests, desiredPeerType]);

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm ${className}`}
    >
      {/* Subtle ambient background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isCashMode
            ? 'radial-gradient(circle at 50% 50%, rgba(37,99,235,0.08) 0%, rgba(248,250,252,0.5) 55%, #FFFFFF 100%)'
            : 'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.09) 0%, rgba(248,250,252,0.5) 55%, #FFFFFF 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top Row: Locality Pill + Radius Pill */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 sm:pt-4">
        <div className="inline-flex max-w-[70%] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-xs sm:text-xs">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate">{USER_HUB.locality}</span>
        </div>

        <span className="tabular-nums shrink-0 rounded-full border border-[#E2E8F0] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-xs">
          Within {radiusLabel}
        </span>
      </div>

      {/* Main Radar Canvas */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-2 py-4">
        <div className="relative h-[390px] w-full max-w-[500px] sm:h-[430px] lg:h-[480px]">
          {requests.length === 0 && (
            <div className="pointer-events-none absolute left-1/2 top-[calc(50%+54px)] z-20 w-56 -translate-x-1/2 text-center text-xs font-medium text-slate-500">
              No live profiles in this radius yet. Keep scanning for nearby users.
            </div>
          )}
          {/* Rotating soft radar sweep */}
          <div
            className="nm-radar-sweep pointer-events-none absolute left-1/2 top-1/2 h-[88%] w-[88%] max-h-[410px] max-w-[410px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, transparent 290deg, ${accentSoft} 360deg)`,
            }}
            aria-hidden="true"
          />

          {/* Concentric Rounded Radar Rings */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[88%] w-[88%] max-h-[410px] max-w-[410px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed"
            style={{ borderColor: isCashMode ? '#BFDBFE' : '#A7F3D0' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[60%] max-h-[280px] max-w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{ borderColor: isCashMode ? '#DBEAFE' : '#D1FAE5' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[32%] w-[32%] max-h-[150px] max-w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{ borderColor: isCashMode ? '#BFDBFE' : '#A7F3D0' }}
            aria-hidden="true"
          />

          {/* Expanding Pulse Rings */}
          <div
            className="nm-radar-pulse pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ borderColor: accentHex }}
            aria-hidden="true"
          />
          <div
            className="nm-radar-pulse-delayed pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ borderColor: accentHex }}
            aria-hidden="true"
          />

          {/* Center "YOU" Node */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white text-xs font-bold text-white shadow-xl sm:h-16 sm:w-16 sm:text-sm"
              style={{
                background: isCashMode
                  ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                  : 'linear-gradient(135deg, #10B981, #059669)',
              }}
            >
              YOU
            </div>
            <span className="mt-1 inline-block whitespace-nowrap rounded-full border border-[#E2E8F0] bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs">
              {isCashMode ? 'Need Cash' : 'Need UPI'}
            </span>
          </div>

          {/* Clickable Peer Profile Nodes with Head Speech Bubbles */}
          {slottedRequests.map(({ req, slot }, idx) => {
            const isNeedsCash = req.type === 'need_cash';
            const isMatching = showAllPins || req.type === desiredPeerType || req.isMine;
            const isSelected = req.id === selectedId;

            const bubbleText = req.isMine
              ? `My post · ${formatINR(req.amount)}`
              : isNeedsCash
                ? 'I need cash'
                : 'I need UPI';

            return (
              <button
                key={req.id}
                type="button"
                onClick={() => onSelectProfile(req.id)}
                aria-label={`View details for ${req.name}, ${formatINR(req.amount)}, ${bubbleText}`}
                className={`group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl p-1 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? 'z-40 scale-110'
                    : isMatching
                      ? 'z-30 opacity-100 hover:z-40 hover:scale-105'
                      : 'z-20 opacity-45 hover:z-40 hover:scale-105 hover:opacity-100'
                }`}
                style={{ left: `${slot.left}%`, top: `${slot.top}%` }}
              >
                <div
                  className="nm-float flex flex-col items-center"
                  style={{ animationDelay: `${idx * 240}ms` }}
                >
                  {/* Speech bubble comment right above the head */}
                  <span
                    className={`relative mb-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-sm transition-shadow group-hover:shadow-md sm:px-2.5 sm:text-[11px] ${
                      req.isMine
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : isNeedsCash
                          ? 'border-blue-200 bg-white text-[#2563EB]'
                          : 'border-emerald-200 bg-white text-[#059669]'
                    }`}
                  >
                    {bubbleText}
                    <span
                      className={`absolute -bottom-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r ${
                        req.isMine
                          ? 'border-amber-300 bg-amber-50'
                          : isNeedsCash
                            ? 'border-blue-200 bg-white'
                            : 'border-emerald-200 bg-white'
                      }`}
                      aria-hidden="true"
                    />
                  </span>

                  {/* Profile Picture */}
                  <div className="relative">
                    <div
                      className={`h-12 w-12 overflow-hidden rounded-full border-[3px] border-white shadow-lg transition-all sm:h-14 sm:w-14 ${
                        isSelected
                          ? isNeedsCash
                            ? 'ring-4 ring-[#2563EB]/45'
                            : 'ring-4 ring-[#10B981]/45'
                          : req.isMine
                            ? 'ring-3 ring-amber-400'
                            : isNeedsCash
                              ? 'ring-2 ring-[#2563EB]/70'
                              : 'ring-2 ring-[#10B981]/70'
                      }`}
                    >
                      <ProfileAvatar seed={req.id} />
                    </div>
                    {req.verified && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-xs">
                        <BadgeCheck className="h-4 w-4 fill-[#2563EB] text-white" />
                      </span>
                    )}
                  </div>

                  {/* Name & Amount tag */}
                  <span className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E2E8F0] bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#0F172A] shadow-xs">
                    <span>{req.name}</span>
                    <span className="text-slate-300">·</span>
                    <span className="tabular-nums font-bold">
                      {formatINR(req.amount)}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend + Tap Hint */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0]/70 bg-white/90 px-4 py-2.5 text-[11px] font-medium text-slate-500 backdrop-blur sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            Needs Cash
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Needs UPI
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
            You
          </span>
        </div>

        <span className="font-semibold text-slate-600">
          {requests.length > RADAR_SLOTS.length
            ? `Showing ${RADAR_SLOTS.length} of ${requests.length} · Tap any profile for details`
            : 'Tap any profile for full details'}
        </span>
      </div>
    </div>
  );
}
