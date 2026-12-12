import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import type { CandidateRecord, CutoffRow } from '../data/candidates';
import { ENROLMENT_META } from '../data/meta';
import { PIN_LENGTH, isValidPinFormat } from '../utils/registry';
import { UpHomeguardEmblem } from './UpHomeguardEmblem';

export interface UnlockPayload {
  token: string;
  candidates: CandidateRecord[];
  cutoffMarks: CutoffRow[];
}

interface PinGateProps {
  onUnlock: (payload: UnlockPayload) => void;
}

export function PinGate({ onUnlock }: PinGateProps) {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''));
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (!submitting && error) {
      inputRefs.current[0]?.focus();
    }
  }, [submitting, error]);

  const submitPin = async (pinValue: string) => {
    if (submitting) return;
    if (!isValidPinFormat(pinValue)) {
      setError('Enter all 6 numeric digits to continue.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinValue }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          typeof data?.error === 'string'
            ? data.error
            : 'Incorrect 6-digit PIN. Please try again.'
        );
        setDigits(Array(PIN_LENGTH).fill(''));
        return;
      }

      onUnlock({
        token: data.token,
        candidates: data.candidates,
        cutoffMarks: data.cutoffMarks,
      });
    } catch {
      setError('Unable to verify PIN right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    if (submitting) return;
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setError(null);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let offset = 0; offset < cleaned.length && index + offset < PIN_LENGTH; offset++) {
        next[index + offset] = cleaned[offset];
      }
      setDigits(next);
      setError(null);
      const nextFocus = Math.min(index + cleaned.length, PIN_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      const joined = next.join('');
      if (isValidPinFormat(joined)) {
        void submitPin(joined);
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setError(null);

    if (index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    } else {
      const joined = next.join('');
      if (isValidPinFormat(joined)) {
        void submitPin(joined);
      }
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (submitting) return;
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
        setError(null);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
      event.preventDefault();
    } else if (event.key === 'ArrowRight' && index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      event.preventDefault();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (submitting) return;
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, PIN_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    const next = Array(PIN_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    setError(null);
    const focusIndex = Math.min(pasted.length, PIN_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
    if (pasted.length === PIN_LENGTH) {
      void submitPin(next.join(''));
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitPin(digits.join(''));
  };

  const filledCount = digits.filter(Boolean).length;

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <section
        aria-label="Protected Access Gate"
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 sm:p-9 shadow-xs"
      >
        <div className="flex flex-col items-center text-center">
          <UpHomeguardEmblem size="lg" />
          <h1 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
            {ENROLMENT_META.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            District: {ENROLMENT_META.district} <span aria-hidden="true">·</span> Protected Registry
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-7" noValidate>
          <div className="flex items-center justify-between mb-3">
            <label htmlFor="pin-digit-0" className="text-xs font-medium text-slate-700">
              Enter 6-Digit Access PIN
            </label>
            <button
              type="button"
              onClick={() => setShowPin((prev) => !prev)}
              aria-label={showPin ? 'Hide PIN digits' : 'Show PIN digits'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 rounded px-1.5 py-1"
            >
              {showPin ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showPin ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-2.5" role="group" aria-label="6-digit PIN input">
            {digits.map((digit, index) => (
              <input
                key={index}
                id={`pin-digit-${index}`}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                maxLength={1}
                disabled={submitting}
                value={digit}
                aria-label={`PIN digit ${index + 1} of ${PIN_LENGTH}`}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`h-12 sm:h-13 w-full rounded-lg border text-center font-mono tabular-nums text-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                  error
                    ? 'border-red-300 bg-red-50/40 text-red-900 focus:border-red-600 focus:ring-red-600/20'
                    : 'border-slate-300 bg-white text-slate-900 focus:border-slate-900 focus:ring-slate-900/15'
                }`}
              />
            ))}
          </div>

          {error && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700 text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={filledCount === 0 || submitting}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Verifying...' : 'Unlock Merit List'}</span>
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          {ENROLMENT_META.boardEnglish}
        </p>
      </section>
    </main>
  );
}
