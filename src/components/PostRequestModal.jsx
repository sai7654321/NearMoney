import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Banknote,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { formatINR } from '../utils/geo';

const AMOUNT_CHIPS = [200, 500, 1000, 2000];
const MIN_AMOUNT = 100;
const MAX_AMOUNT = 5000;

export default function PostRequestModal({
  isOpen,
  defaultType,
  onClose,
  onSubmit,
}) {
  const [type, setType] = useState(defaultType || 'need_cash');
  const [amountInput, setAmountInput] = useState('500');
  const [radius, setRadius] = useState(1000);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType(defaultType || 'need_cash');
      setAmountInput('500');
      setRadius(1000);
      setError('');
    }
  }, [isOpen, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedAmount = Number(amountInput);
  const isAmountValid =
    amountInput.trim() !== '' &&
    Number.isFinite(parsedAmount) &&
    parsedAmount >= MIN_AMOUNT &&
    parsedAmount <= MAX_AMOUNT;

  const handleAmountChange = (e) => {
    const cleaned = e.target.value.replace(/[^\d]/g, '').slice(0, 5);
    setAmountInput(cleaned);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isAmountValid) {
      setError(`Please enter an amount between ${formatINR(MIN_AMOUNT)} and ${formatINR(MAX_AMOUNT)}.`);
      return;
    }

    onSubmit({
      type,
      amount: Math.round(parsedAmount),
      radius,
    });
  };

  const isCash = type === 'need_cash';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-request-title"
    >
      <div
        className="animate-fade-up max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1.5 w-10 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="post-request-title"
              className="text-lg font-bold tracking-tight text-[#0F172A]"
            >
              Set up your request
            </h2>
            <p className="text-xs text-slate-500">
              Choose an amount and how far to scan for a match
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {/* Request Type Selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              What do you need?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setType('need_cash')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all ${
                  isCash
                    ? 'border-[#2563EB] bg-blue-50/70 ring-2 ring-blue-500/20'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                    isCash ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Banknote className="h-4 w-4" />
                </span>
                <span className="mt-1 text-sm font-bold text-[#0F172A]">
                  Need Cash
                </span>
                <span className="text-[11px] text-slate-500">
                  I will pay via UPI
                </span>
              </button>

              <button
                type="button"
                onClick={() => setType('need_upi')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all ${
                  !isCash
                    ? 'border-[#10B981] bg-emerald-50/70 ring-2 ring-emerald-500/20'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                    !isCash ? 'bg-[#10B981] text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </span>
                <span className="mt-1 text-sm font-bold text-[#0F172A]">
                  Need UPI
                </span>
                <span className="text-[11px] text-slate-500">
                  I will hand over cash
                </span>
              </button>
            </div>
          </div>

          {/* Amount Input + Quick Chips */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="swap-amount-input"
                className="text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Amount
              </label>
              <span className="tabular-nums text-[11px] font-medium text-slate-400">
                Limit: ₹100 – ₹5,000
              </span>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-400">
                ₹
              </span>
              <input
                id="swap-amount-input"
                type="text"
                inputMode="numeric"
                value={amountInput}
                onChange={handleAmountChange}
                placeholder="500"
                className={`tabular-nums w-full rounded-2xl border bg-[#F8FAFC] py-3 pl-9 pr-4 text-2xl font-bold text-[#0F172A] outline-none transition focus:bg-white ${
                  amountInput && !isAmountValid
                    ? 'border-red-400 ring-2 ring-red-100'
                    : isCash
                      ? 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100'
                      : 'border-[#E2E8F0] focus:border-[#10B981] focus:ring-2 focus:ring-emerald-100'
                }`}
              />
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {AMOUNT_CHIPS.map((amt) => {
                const active = Number(amountInput) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmountInput(String(amt));
                      if (error) setError('');
                    }}
                    className={`tabular-nums rounded-xl border py-2 text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? isCash
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-[#10B981] bg-emerald-50 text-[#059669]'
                        : 'border-[#E2E8F0] bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {formatINR(amt)}
                  </button>
                );
              })}
            </div>

            {amountInput && !isAmountValid && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                Enter an amount between ₹100 and ₹5,000.
              </p>
            )}
          </div>

          {/* Search Radius */}
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Search radius
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {[500, 1000, 2000].map((distance) => (
                <button
                  key={distance}
                  type="button"
                  onClick={() => setRadius(distance)}
                  aria-pressed={radius === distance}
                  className={`rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                    radius === distance
                      ? isCash
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-[#10B981] bg-emerald-50 text-[#059669]'
                      : 'border-[#E2E8F0] bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {distance < 1000 ? `${distance} m` : `${distance / 1000} km`}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Validation Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Disclaimer + Summary */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-xs leading-relaxed text-slate-600">
              NearMoney is discovery-only (no wallet or escrow). Exchange{' '}
              <strong className="tabular-nums text-[#0F172A]">
                {isAmountValid ? formatINR(parsedAmount) : '₹—'}
              </strong>
              {' '}within{' '}
              <strong className="text-[#0F172A]">
                {radius < 1000 ? `${radius} m` : `${radius / 1000} km`}
              </strong>{' '}
              and verify your match before exchanging.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!isAmountValid}
            className={`w-full rounded-2xl py-3.5 text-sm font-bold text-white shadow-sm transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
              isCash
                ? 'bg-[#2563EB] hover:bg-blue-700 shadow-blue-500/20'
                : 'bg-[#10B981] hover:bg-emerald-600 shadow-emerald-500/20'
            }`}
          >
            Scan for Nearby Matches
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
