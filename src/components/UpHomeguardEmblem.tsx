import { useState } from 'react';

interface UpHomeguardEmblemProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-14 w-14',
};

export function UpHomeguardEmblem({ size = 'md' }: UpHomeguardEmblemProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full border border-slate-300 bg-white flex items-center justify-center text-slate-800`}
        aria-label="U.P. Homeguard Official Emblem"
      >
        <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="17" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M20 8L28 13V21C28 26.2 24.5 30.6 20 32C15.5 30.6 12 26.2 12 21V13L20 8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M20 13V26M15 19H25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src="/assets/up-homeguard-logo.jpg"
      alt="U.P. Police Recruitment & Promotion Board Emblem"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover border border-slate-200 bg-white`}
    />
  );
}
