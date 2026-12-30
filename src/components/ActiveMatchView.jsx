import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  QUICK_CHAT_CHIPS,
  RATING_TAGS,
  getSimulatedReply,
} from '../data/mockRequests';
import { formatDistance, formatINR } from '../utils/geo';
import ProfileAvatar from './ProfileAvatar';

export default function ActiveMatchView({
  match,
  distanceMeters,
  messages,
  onSendMessage,
  onCancelMatch,
  onCompleteExchange,
  onGoExplore,
}) {
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [shakeOtp, setShakeOtp] = useState(false);
  const [stage, setStage] = useState('handover'); // 'handover' | 'success'
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState(['Smooth handover']);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [copiedLocation, setCopiedLocation] = useState(false);

  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const chatEndRef = useRef(null);

  // Reset local handover state when a new match starts
  useEffect(() => {
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setStage('handover');
    setRating(5);
    setHoverRating(0);
    setSelectedTags(['Smooth handover']);
    setShowEmergency(false);
    setShowCancelConfirm(false);
  }, [match?.id]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isTyping]);

  // Escape closes dialogs
  useEffect(() => {
    if (!showEmergency && !showCancelConfirm) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowEmergency(false);
        setShowCancelConfirm(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showEmergency, showCancelConfirm]);

  if (!match) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-slate-400 shadow-sm">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-xl font-bold tracking-tight text-[#0F172A]">
          No active meetup yet
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
          Accept a nearby Cash or UPI request on the map to start a secure
          OTP-verified handover.
        </p>
        <button
          type="button"
          onClick={onGoExplore}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          Explore Nearby Requests
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // If peer needs UPI, user gives UPI & receives Cash. If peer needs Cash, user gives Cash & receives UPI.
  const userReceivesCash = match.type === 'need_upi';
  const accentColor = userReceivesCash ? '#2563EB' : '#10B981';

  const triggerChatSend = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    onSendMessage({
      id: `msg-${Date.now()}`,
      sender: 'me',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      onSendMessage({
        id: `msg-peer-${Date.now()}`,
        sender: 'peer',
        text: getSimulatedReply(text, match),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }, 900);
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (otpError) setOtpError('');

    if (digit && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    setOtpError('');
    const focusIdx = Math.min(3, pasted.length - 1);
    otpRefs[focusIdx].current?.focus();
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 4) {
      setOtpError('Please enter all 4 digits of the handover OTP.');
      setShakeOtp(true);
      setTimeout(() => setShakeOtp(false), 350);
      return;
    }

    if (entered !== match.otp) {
      setOtpError('Incorrect OTP. Please double-check with your peer and try again.');
      setShakeOtp(true);
      setTimeout(() => setShakeOtp(false), 350);
      return;
    }

    setOtpError('');
    setStage('success');
  };

  const fillDemoOtp = () => {
    setOtpDigits(match.otp.split(''));
    setOtpError('');
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleCopyLocation = async () => {
    const shareText = `NearMoney live meetup: Meeting ${match.name} at ${match.spot} (Indiranagar, Bengaluru) for ₹${match.amount}.`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
    setCopiedLocation(true);
    setTimeout(() => setCopiedLocation(false), 2200);
  };

  // Completed & Rating Screen
  if (stage === 'success') {
    return (
      <div className="animate-fade-up mx-auto max-w-lg px-4 py-8 sm:py-12">
        <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-6 text-center shadow-lg sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            OTP Verified Handover
          </span>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A]">
            Exchange Complete!
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            You successfully {userReceivesCash ? 'received' : 'received'}{' '}
            <strong className="tabular-nums text-[#0F172A]">
              {formatINR(match.amount)}
            </strong>{' '}
            {userReceivesCash ? 'in Cash' : 'via UPI'} with{' '}
            <strong className="text-[#0F172A]">{match.name}</strong>
            {match.tip > 0 ? ` (+₹${match.tip} tip)` : ''}.
          </p>

          {/* Rating Widget */}
          <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <p className="text-sm font-semibold text-[#0F172A]">
              Rate your experience with {match.name}
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="rounded-lg p-1 transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        active
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
              {rating === 5 && 'Excellent handover'}
              {rating === 4 && 'Very good'}
              {rating === 3 && 'Good'}
              {rating === 2 && 'Could be smoother'}
              {rating === 1 && 'Had an issue'}
            </p>

            {/* Quick feedback tags */}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {RATING_TAGS.map((tag) => {
                const selected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#E2E8F0] bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCompleteExchange(rating, selectedTags)}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600 active:scale-[0.99]"
          >
            Submit Rating & View History
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const steps = [
    { label: 'Matched', done: true },
    { label: 'Meet at Spot', done: messages.length > 1 },
    { label: 'OTP Handover', active: true },
  ];

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 pb-24 sm:px-6 lg:pb-10">
      {/* Step Progress Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 sm:gap-x-2">
          {steps.map((s, idx) => (
            <React.Fragment key={s.label}>
              <div className="inline-flex items-center gap-1 sm:gap-1.5">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-6 sm:w-6 sm:text-[11px] ${
                    s.done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-[#0F172A] text-white'
                  }`}
                >
                  {s.done ? <Check className="h-3 w-3 stroke-[3]" /> : idx + 1}
                </span>
                <span className="whitespace-nowrap text-[11px] font-semibold text-[#0F172A] sm:text-sm">
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <span className="h-px w-3 bg-slate-300 sm:w-10" />
              )}
            </React.Fragment>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowEmergency(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 shadow-sm transition hover:bg-red-100 active:scale-[0.98]"
        >
          <ShieldAlert className="h-4 w-4" />
          Emergency / 112
        </button>
      </div>

      {/* Match Summary Card */}
      <div className="mb-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <div className="h-13 w-13 overflow-hidden rounded-full border-2 border-white shadow-sm ring-1 ring-[#E2E8F0]">
                <ProfileAvatar seed={match.id} />
              </div>
              {match.verified && (
                <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white">
                  <BadgeCheck className="h-5 w-5 fill-[#2563EB] text-white" />
                </span>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Meetup with {match.name}
                </h2>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {match.rating.toFixed(1)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  {match.spot}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Navigation className="h-3 w-3 text-slate-400" />
                  {formatDistance(distanceMeters)}
                </span>
              </div>
            </div>
          </div>

          {/* Exchange Pill */}
          <div
            className="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 sm:flex-col sm:items-end sm:gap-0.5"
            style={{
              borderColor: userReceivesCash ? '#BFDBFE' : '#A7F3D0',
              backgroundColor: userReceivesCash ? '#EFF6FF' : '#ECFDF5',
            }}
          >
            <span
              className="text-[11px] font-semibold uppercase tracking-wide"
              style={{ color: accentColor }}
            >
              {userReceivesCash
                ? 'Pay UPI → Get Cash'
                : 'Give Cash → Get UPI'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="tabular-nums text-2xl font-bold text-[#0F172A]">
                {formatINR(match.amount)}
              </span>
              {match.tip > 0 && (
                <span className="tabular-nums text-xs font-semibold text-amber-700">
                  +₹{match.tip} tip
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid: Quick Chat & OTP Verification */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Quick Chat */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-slate-500" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                Quick Chat with {match.name}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online nearby
            </span>
          </div>

          {/* Messages */}
          <div className="flex h-64 flex-col gap-2.5 overflow-y-auto bg-[#F8FAFC] p-4 sm:h-72">
            {messages.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-xs ${
                      isMe
                        ? 'rounded-br-sm bg-[#0F172A] text-white'
                        : 'rounded-bl-sm border border-[#E2E8F0] bg-white text-[#0F172A]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">
                    {isMe ? 'You' : match.name} · {msg.time}
                  </span>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-1.5 self-start rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs text-slate-500">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" />
                </span>
                {match.name} is typing…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Reply Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#E2E8F0]/70 bg-white px-3 py-2">
            {QUICK_CHAT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => triggerChatSend(chip)}
                className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerChatSend(chatInput);
            }}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Message ${match.name}...`}
              maxLength={140}
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white transition hover:bg-slate-800 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* Right: 4-Digit OTP Handover Verification */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  4-Digit Handover OTP
                </h3>
                <p className="text-xs text-slate-500">
                  Enter {match.name}’s OTP once money is exchanged
                </p>
              </div>
            </div>

            {/* Demo Mode Helper Pill */}
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
              <span>
                Demo OTP:{' '}
                <strong className="tabular-nums tracking-widest text-amber-950">
                  {match.otp}
                </strong>
              </span>
              <button
                type="button"
                onClick={fillDemoOtp}
                className="rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-amber-800 shadow-xs ring-1 ring-amber-200 transition hover:bg-amber-100"
              >
                Auto-fill
              </button>
            </div>

            <form onSubmit={handleVerifyOtp} className="mt-5">
              <div
                className={`grid grid-cols-4 gap-2.5 ${shakeOtp ? 'animate-shake' : ''}`}
                onPaste={handleOtpPaste}
              >
                {otpDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={otpRefs[i]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`OTP digit ${i + 1}`}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className={`tabular-nums h-14 w-full rounded-2xl border bg-[#F8FAFC] text-center text-2xl font-bold text-[#0F172A] outline-none transition focus:bg-white ${
                      otpError
                        ? 'border-red-400 ring-2 ring-red-100'
                        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100'
                    }`}
                  />
                ))}
              </div>

              {otpError && (
                <p className="mt-2.5 text-center text-xs font-medium text-red-600">
                  {otpError}
                </p>
              )}

              <button
                type="submit"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600 active:scale-[0.99]"
              >
                <ShieldCheck className="h-4 w-4" />
                Verify OTP & Complete Exchange
              </button>
            </form>

            {/* Safety Checklist */}
            <div className="mt-5 space-y-2 rounded-2xl bg-[#F8FAFC] p-3.5 text-xs text-slate-600">
              <p className="font-semibold text-[#0F172A]">Quick Safety Check</p>
              <ul className="space-y-1.5">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Stay in a well-lit public spot ({match.spot}).</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    Verify {userReceivesCash ? 'cash notes' : 'UPI credit alert'} before confirming OTP.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCancelConfirm(true)}
            className="mt-4 w-full rounded-xl py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-red-600"
          >
            Cancel this match
          </button>
        </section>
      </div>

      {/* Emergency / 112 Safety Sheet */}
      {showEmergency &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
            onClick={() => setShowEmergency(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="emergency-title"
          >
            <div
              className="animate-fade-up w-full rounded-t-3xl bg-white p-6 shadow-2xl sm:max-w-md sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                    <AlertTriangle className="h-6 w-6" />
                  </span>
                  <div>
                    <h3
                      id="emergency-title"
                      className="text-lg font-bold text-[#0F172A]"
                    >
                      Safety & Emergency Help
                    </h3>
                    <p className="text-xs text-slate-500">
                      Your safety always comes first
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmergency(false)}
                  aria-label="Close safety dialog"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-2.5">
                <a
                  href="tel:112"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                >
                  <PhoneCall className="h-4 w-4" />
                  Call 112 — National Emergency
                </a>

                <button
                  type="button"
                  onClick={handleCopyLocation}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-100"
                >
                  {copiedLocation ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Meetup Details Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" />
                      Copy Meetup Details to Share
                    </>
                  )}
                </button>
              </div>

              <p className="mt-4 rounded-xl bg-red-50/70 p-3 text-xs leading-relaxed text-red-800">
                If you feel uncomfortable, move to a crowded store, ATM lobby, or
                metro security desk immediately and cancel the exchange.
              </p>

              <button
                type="button"
                onClick={() => {
                  setShowEmergency(false);
                  onCancelMatch();
                }}
                className="mt-3 w-full rounded-xl py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                Leave & Cancel Match Now
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Cancel Confirmation Dialog */}
      {showCancelConfirm &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
            onClick={() => setShowCancelConfirm(false)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="animate-fade-up w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-[#0F172A]">Cancel meetup?</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                You’ll return to Explore and {match.name}’s listing will reappear on
                the map.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(false)}
                  className="rounded-xl border border-[#E2E8F0] py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                >
                  Keep Match
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCancelConfirm(false);
                    onCancelMatch();
                  }}
                  className="rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Yes, Cancel
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
