import React from 'react';

const AVATAR_PALETTES = [
  { skin: '#F2C9A5', hair: '#1E293B', shirt: '#10B981', bg: '#ECFDF5' },
  { skin: '#E5B28D', hair: '#334155', shirt: '#2563EB', bg: '#EFF6FF' },
  { skin: '#D99E76', hair: '#1F2937', shirt: '#0D9488', bg: '#F0FDFA' },
  { skin: '#F3CFAF', hair: '#3F2E21', shirt: '#4F46E5', bg: '#EEF2FF' },
  { skin: '#E2AC84', hair: '#0F172A', shirt: '#059669', bg: '#ECFDF5' },
  { skin: '#ECC09B', hair: '#27272A', shirt: '#0284C7', bg: '#F0F9FF' },
  { skin: '#DC9F77', hair: '#18181B', shirt: '#16A34A', bg: '#F0FDF4' },
  { skin: '#F0C5A0', hair: '#3B2F2F', shirt: '#3B82F6', bg: '#EFF6FF' },
];

export function getAvatarPalette(seed = '') {
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 997;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export default function ProfileAvatar({ seed = 'user', className = 'h-full w-full' }) {
  const { skin, hair, shirt, bg } = getAvatarPalette(seed);
  return (
    <svg
      viewBox="0 0 64 64"
      className={`block rounded-full ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {/* Shoulders / shirt */}
      <path
        d="M11 62c2.5-12.5 11.5-18.5 21-18.5S50.5 49.5 53 62"
        fill={shirt}
      />
      {/* Neck */}
      <rect x="27" y="37" width="10" height="9" rx="4" fill={skin} />
      {/* Head */}
      <circle cx="32" cy="27" r="12.5" fill={skin} />
      {/* Hair */}
      <path
        d="M19.5 26c0-8.5 5.6-14 12.5-14s12.5 5.5 12.5 14c-2.2-4.2-6.6-6.3-12.5-6.3S21.7 21.8 19.5 26z"
        fill={hair}
      />
      {/* Eyes */}
      <circle cx="27.5" cy="28" r="1.4" fill="#0F172A" />
      <circle cx="36.5" cy="28" r="1.4" fill="#0F172A" />
      {/* Warm smile */}
      <path
        d="M27.8 33.2c1.2 1.4 2.7 2 4.2 2s3-.6 4.2-2"
        fill="none"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
  );
}
