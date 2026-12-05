import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'locked';

const TONE_BY_CODE: Readonly<Record<string, Tone>> = {
  DRAFT: 'neutral',
  NEW: 'neutral',
  IN_REVIEW: 'info',
  POSTED: 'info',
  OPEN: 'info',
  PENDING: 'info',
  APPROVED: 'success',
  EFFECTIVE: 'success',
  RELEASED: 'success',
  REL: 'success',
  QUARANTINE: 'warning',
  ON_HOLD: 'warning',
  RWK: 'warning',
  REJECTED: 'danger',
  REJ: 'danger',
  OOS: 'danger',
  FAILED: 'danger',
  CLOSED: 'locked',
  SHIPPED: 'locked',
  LOCKED: 'locked',
};

function Mini({ d }: { readonly d: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      {d}
    </svg>
  );
}

const ICONS: Readonly<Record<Tone, ReactNode>> = {
  neutral: <Mini d={<path d="M7 3h7l5 5v13H7zM14 3v5h5" />} />,
  info: (
    <Mini
      d={
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.5L15 15" />
        </>
      }
    />
  ),
  success: <Mini d={<path d="m5 12 4.5 4.5L19 7" />} />,
  warning: <Mini d={<path d="m12 4 9 16H3zM12 10v4M12 17h.01" />} />,
  danger: <Mini d={<path d="M6 6l12 12M18 6 6 18" />} />,
  locked: <Mini d={<path d="M8 11V8a4 4 0 1 1 8 0v3M6 11h12v9H6z" />} />,
};

function toneOf(code: string): Tone {
  return TONE_BY_CODE[code] ?? (code.startsWith('REJ') ? 'danger' : 'neutral');
}

/** Six-class GMP status chip (Persian label + icon; colour is never the only signal). */
export function StatusChip({ code, label }: { readonly code: string; readonly label?: string | null }) {
  const { t } = useTranslation();
  const tone = toneOf(code);
  const text =
    label !== undefined && label !== null && label !== ''
      ? label
      : t(`status.${code}`, { defaultValue: code });
  return (
    <span className={`status-chip status-chip-${tone}`}>
      {ICONS[tone]}
      {text}
    </span>
  );
}
