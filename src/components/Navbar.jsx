import React from 'react';
import {
  Banknote,
  Clock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { RADIUS_OPTIONS, USER_HUB } from '../utils/geo';

export default function Navbar({
  activeTab,
  onTabChange,
  mode,
  onModeChange,
  radius,
  onRadiusChange,
  hasActiveMatch,
  historyCount,
  matchCount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        {/* Top Row: Brand and Desktop Tabs */}
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onTabChange('explore')}
              className="flex shrink-0 items-center gap-2 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:gap-2.5"
              aria-label="NearMoney home"
            >
              <img
                src="/logo.png"
                alt="UPI X CASH"
                className="h-9 w-auto shrink-0 object-contain mix-blend-multiply sm:h-10"
              />
              <span className="h-5 w-px shrink-0 bg-[#E2E8F0]" aria-hidden="true" />
              <span className="flex flex-col leading-tight">
                <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-[#0F172A] sm:text-[17px]">
                  NearMoney
                </span>
                <span className="hidden text-[10px] font-medium tracking-wide text-slate-400 sm:block">
                  P2P EXCHANGE
                </span>
              </span>
            </button>

            <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1 text-xs font-medium text-emerald-700 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{USER_HUB.badge}</span>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav
            className="hidden items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 lg:flex"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              onClick={() => onTabChange('explore')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === 'explore'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              Explore
            </button>

            <button
              type="button"
              onClick={() => onTabChange('active')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === 'active'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Active Match
              {hasActiveMatch && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange('history')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              History
              {historyCount > 0 && (
                <span className="tabular-nums rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-slate-700">
                  {historyCount}
                </span>
              )}
            </button>
          </nav>

          <div className="hidden items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 sm:inline-flex md:hidden">
            <ShieldCheck className="h-3 w-3 shrink-0" />
            <span>Indiranagar</span>
          </div>
        </div>

        {/* Mode Toggle + Radius Row (shown on Explore) */}
        {activeTab === 'explore' && (
          <div className="flex flex-col gap-2.5 border-t border-[#E2E8F0]/70 py-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Segmented Mode Toggle */}
            <div
              className="grid grid-cols-2 rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-1 sm:inline-flex"
              role="group"
              aria-label="Exchange mode"
            >
              <button
                type="button"
                onClick={() => onModeChange('need_cash')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  mode === 'need_cash'
                    ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-500/25'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Banknote className="h-4 w-4 shrink-0" />
                <span className="truncate">I Need Cash</span>
                <span
                  className={`hidden text-[11px] font-medium md:inline ${
                    mode === 'need_cash' ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  (Pay UPI)
                </span>
              </button>

              <button
                type="button"
                onClick={() => onModeChange('need_upi')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  mode === 'need_upi'
                    ? 'bg-[#10B981] text-white shadow-sm shadow-emerald-500/25'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Smartphone className="h-4 w-4 shrink-0" />
                <span className="truncate">I Need UPI</span>
                <span
                  className={`hidden text-[11px] font-medium md:inline ${
                    mode === 'need_upi' ? 'text-emerald-100' : 'text-slate-400'
                  }`}
                >
                  (Give Cash)
                </span>
              </button>
            </div>

            {/* Radius Filter + Live Match Count */}
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="hidden text-xs font-medium text-slate-500 xl:inline">
                <span className="tabular-nums font-semibold text-[#0F172A]">
                  {matchCount}
                </span>{' '}
                {matchCount === 1 ? 'match' : 'matches'} nearby
              </span>

              <div
                className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1"
                role="group"
                aria-label="Search radius"
              >
                <span className="pl-2 pr-1 text-[11px] font-medium text-slate-400">
                  Radius
                </span>
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onRadiusChange(opt.value)}
                    className={`tabular-nums rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
                      radius === opt.value
                        ? 'bg-white text-[#0F172A] shadow-sm ring-1 ring-[#E2E8F0]'
                        : 'text-slate-500 hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
