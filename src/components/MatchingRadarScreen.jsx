import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { USER_HUB } from '../utils/geo';

// Orbital positions kept safely away from horizontal edges for 360px phones
const ORBIT_SLOTS = [
  { left: '25%', top: '24%', delay: 220 },
  { left: '75%', top: '25%', delay: 560 },
  { left: '24%', top: '71%', delay: 900 },
  { left: '76%', top: '70%', delay: 1240 },
  { left: '50%', top: '12%', delay: 1580 },
];

export default function MatchingRadarScreen({ mode, peers, onComplete }) {
  const isCash = mode === 'need_cash';
  const [visibleCount, setVisibleCount] = useState(0);
  const [phase, setPhase] = useState('scanning'); // 'scanning' | 'found'
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const showcasePeers = (peers || []).slice(0, 5);

  useEffect(() => {
    const timers = [];

    ORBIT_SLOTS.forEach((slot, idx) => {
      if (idx < showcasePeers.length) {
        timers.push(
          setTimeout(() => {
            setVisibleCount((prev) => Math.max(prev, idx + 1));
          }, slot.delay)
        );
      }
    });

    timers.push(
      setTimeout(() => {
        setPhase('found');
      }, 2200)
    );

    timers.push(
      setTimeout(() => {
        onCompleteRef.current?.();
      }, 3400)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [showcasePeers.length]);

  const accentHex = isCash ? '#2563EB' : '#10B981';
  const accentSoft = isCash ? 'rgba(37, 99, 235, 0.16)' : 'rgba(16, 185, 129, 0.18)';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-[#F8FAFC] px-4 py-6">
      {/* Ambient soft background glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors"
        style={{
          background: isCash
            ? 'radial-gradient(circle, rgba(37,99,235,0.14) 0%, rgba(248,250,252,0) 68%)'
            : 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(248,250,252,0) 68%)',
        }}
        aria-hidden="true"
      />

      {/* Top Bar */}
      <div className="relative z-10 flex w-full max-w-xl items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="UPI X CASH"
            className="h-9 w-auto object-contain mix-blend-multiply"
          />
          <span className="h-4 w-px bg-[#E2E8F0]" aria-hidden="true" />
          <span className="text-sm font-bold text-[#0F172A]">NearMoney</span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-slate-300 hover:text-[#0F172A]"
        >
          Skip
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Radar Stage */}
      <div className="relative z-10 my-4 flex flex-col items-center">
        <div className="relative h-[320px] w-[320px] sm:h-[430px] sm:w-[430px]">
          {/* Rotating soft radar sweep */}
          <div
            className="nm-radar-sweep pointer-events-none absolute inset-[6%] rounded-full"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, transparent 285deg, ${accentSoft} 360deg)`,
            }}
            aria-hidden="true"
          />

          {/* Concentric Rounded Radar Circles */}
          <div
            className="pointer-events-none absolute inset-[6%] rounded-full border border-dashed"
            style={{ borderColor: isCash ? '#BFDBFE' : '#A7F3D0' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-[21%] rounded-full border"
            style={{ borderColor: isCash ? '#DBEAFE' : '#D1FAE5' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-[36%] rounded-full border"
            style={{ borderColor: isCash ? '#BFDBFE' : '#A7F3D0' }}
            aria-hidden="true"
          />

          {/* Expanding Pulse Rings from Center */}
          <div
            className="nm-radar-pulse pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ borderColor: accentHex }}
            aria-hidden="true"
          />
          <div
            className="nm-radar-pulse-delayed pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ borderColor: accentHex }}
            aria-hidden="true"
          />

          {/* Center "You" Node */}
          <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-center">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white text-sm font-bold text-white shadow-xl sm:h-20 sm:w-20 sm:text-base"
              style={{
                background: isCash
                  ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                  : 'linear-gradient(135deg, #10B981, #059669)',
              }}
            >
              YOU
            </div>
            <span className="mt-1.5 inline-block rounded-full border border-[#E2E8F0] bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs whitespace-nowrap">
              {isCash ? 'Need Cash' : 'Need UPI'}
            </span>
          </div>

          {/* Popping Peer Avatars + Speech Bubble Comments Above Their Head */}
          {showcasePeers.map((peer, idx) => {
            if (idx >= visibleCount) return null;
            const slot = ORBIT_SLOTS[idx];
            const isPeerNeedsCash = peer.type === 'need_cash';
            const bubble = isPeerNeedsCash ? 'Needs Cash' : 'Needs UPI';

            return (
              <div
                key={peer.id}
                className="nm-avatar-pop absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: slot.left, top: slot.top }}
              >
                <div
                  className="nm-float flex flex-col items-center"
                  style={{ animationDelay: `${idx * 220}ms` }}
                >
                  {/* Speech bubble comment sitting right on profile picture head */}
                  <div
                    className={`relative mb-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-md sm:px-3 sm:py-1 sm:text-[11px] ${
                      isPeerNeedsCash
                        ? 'border-blue-200 bg-white text-[#2563EB]'
                        : 'border-emerald-200 bg-white text-[#059669]'
                    }`}
                  >
                    {bubble}
                    <span
                      className={`absolute -bottom-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r bg-white ${
                        isPeerNeedsCash ? 'border-blue-200' : 'border-emerald-200'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Rounded Profile Picture */}
                  <div
                    className={`relative h-12 w-12 overflow-hidden rounded-full border-[3px] border-white shadow-lg ring-2 sm:h-14 sm:w-14 ${
                      isPeerNeedsCash ? 'ring-[#2563EB]/70' : 'ring-[#10B981]/70'
                    }`}
                  >
                    <ProfileAvatar seed={peer.id} />
                  </div>

                  {/* Name pill */}
                  <span className="mt-1 whitespace-nowrap rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]">
                    {peer.name}
                  </span>
                </div>
              </div>
            );
          })}
          {showcasePeers.length === 0 && phase === 'found' && (
            <div className="absolute left-1/2 top-[calc(50%+68px)] z-20 w-48 -translate-x-1/2 text-center text-xs font-medium text-slate-500">
              Your profile is ready. Nearby profiles will appear here when users are live.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Status & Progress */}
      <div className="relative z-10 w-full max-w-sm text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-sm">
          {phase === 'found' ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>
                {showcasePeers.length > 0 ? (
                  <>
                    Found <strong className="tabular-nums">{showcasePeers.length}</strong>{' '}
                    nearby profiles
                  </>
                ) : (
                  'No live profiles found yet'
                )}
              </span>
            </>
          ) : (
            <>
              <span
                className="h-2.5 w-2.5 animate-pulse rounded-full"
                style={{ backgroundColor: accentHex }}
              />
              <span>
                {isCash
                  ? 'Finding people offering cash nearby…'
                  : 'Finding people offering UPI nearby…'}
              </span>
            </>
          )}
        </div>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Scanning verified peers around {USER_HUB.locality}
        </p>

        {/* Smooth Progress Bar */}
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="nm-progress-fill h-full rounded-full"
            style={{
              backgroundColor: accentHex,
            }}
          />
        </div>
      </div>
    </div>
  );
}
