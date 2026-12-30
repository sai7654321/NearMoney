import React, { useState } from 'react';
import {
  Banknote,
  KeyRound,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { USER_HUB } from '../utils/geo';

export default function WelcomeScreen({
  initialMode = 'need_cash',
  cashOfferCount = 0,
  upiOfferCount = 0,
  onSelectMode,
}) {
  const [selected, setSelected] = useState(initialMode);
  const isCash = selected === 'need_cash';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-8">
      {/* Subtle fintech ambient tint */}
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl"
        aria-hidden="true"
      />

      <div className="animate-fade-up relative z-10 w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-6 text-center shadow-xl shadow-slate-200/60 sm:p-9">
        {/* Brand Header */}
        <div className="flex flex-col items-center">
          <img
            src="/logo.png"
            alt="UPI X CASH"
            className="h-14 w-auto object-contain mix-blend-multiply sm:h-16"
          />
          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-[#0F172A]">
              NearMoney
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3 w-3 shrink-0" />
              {USER_HUB.badge}
            </span>
          </div>
        </div>

        {/* Prompt Headline */}
        <h1 className="mt-7 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[26px]">
          What do you need right now?
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Choose how you’d like to swap{' '}
          <strong className="tabular-nums font-semibold text-[#0F172A]">
            ₹100–₹5,000
          </strong>{' '}
          with verified peers nearby.
        </p>

        {/* Segmented Pill Toggle (matching uploaded image style) */}
        <div
          className="mt-7 grid grid-cols-2 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] p-1.5 shadow-inner shadow-slate-200/40"
          role="group"
          aria-label="Choose exchange mode"
        >
          <button
            type="button"
            onClick={() => {
              setSelected('need_cash');
              onSelectMode('need_cash');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-full px-3 py-3 text-sm font-bold transition-all duration-200 sm:flex-row sm:gap-1.5 sm:px-4 sm:py-3.5 ${
              isCash
                ? 'bg-[#2563EB] text-white shadow-md shadow-blue-500/30'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              <span className="whitespace-nowrap text-[13px] sm:text-[15px]">
                I Need Cash
              </span>
            </span>
            <span
              className={`whitespace-nowrap text-[11px] font-medium sm:text-xs ${
                isCash ? 'text-blue-100' : 'text-slate-400'
              }`}
            >
              (Pay UPI)
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelected('need_upi');
              onSelectMode('need_upi');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-full px-3 py-3 text-sm font-bold transition-all duration-200 sm:flex-row sm:gap-1.5 sm:px-4 sm:py-3.5 ${
              !isCash
                ? 'bg-[#10B981] text-white shadow-md shadow-emerald-500/30'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              <span className="whitespace-nowrap text-[13px] sm:text-[15px]">
                I Need UPI
              </span>
            </span>
            <span
              className={`whitespace-nowrap text-[11px] font-medium sm:text-xs ${
                !isCash ? 'text-emerald-100' : 'text-slate-400'
              }`}
            >
              (Give Cash)
            </span>
          </button>
        </div>

        {/* Live Context Pill */}
        <div
          className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            isCash
              ? 'border-blue-100 bg-blue-50/80 text-blue-800'
              : 'border-emerald-100 bg-emerald-50/80 text-emerald-800'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isCash ? 'bg-[#2563EB]' : 'bg-[#10B981]'
            }`}
          />
          <span>
            {isCash ? (
              <>
                <strong className="tabular-nums">{cashOfferCount}</strong>{' '}
                {cashOfferCount === 1 ? 'peer' : 'peers'} nearby offering cash
              </>
            ) : (
              <>
                <strong className="tabular-nums">{upiOfferCount}</strong>{' '}
                {upiOfferCount === 1 ? 'peer' : 'peers'} nearby offering UPI
              </>
            )}
          </span>
        </div>



        {/* Trust Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#E2E8F0]/80 pt-5 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            Public safe spots
          </span>
          <span className="inline-flex items-center gap-1">
            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
            4-digit OTP handover
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            No wallet or escrow
          </span>
        </div>
      </div>
    </div>
  );
}
