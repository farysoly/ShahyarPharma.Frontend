import { useMemo, useState } from 'react';

import type { TransitionView } from '../api';

export type OverlayParts = 'all' | 'buttons' | 'dialogs';

export interface TransitionOverlayState {
  readonly active: TransitionView | null;
  readonly reasonOpen: boolean;
  readonly signOpen: boolean;
  readonly reason: string;
  readonly reasonError: string | undefined;
  readonly error: unknown;
  readonly running: boolean;
  readonly blocking: boolean;
  readonly setActive: (value: TransitionView | null) => void;
  readonly setReasonOpen: (open: boolean) => void;
  readonly setSignOpen: (open: boolean) => void;
  readonly setReason: (value: string) => void;
  readonly setReasonError: (value: string | undefined) => void;
  readonly setError: (value: unknown) => void;
  readonly setRunning: (value: boolean) => void;
  readonly start: (transition: TransitionView) => void;
}

export function useTransitionOverlay(): TransitionOverlayState {
  const [active, setActive] = useState<TransitionView | null>(null);
  const [reasonOpen, setReasonOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);
  const [running, setRunning] = useState(false);
  return useMemo(
    () => ({
      active,
      reasonOpen,
      signOpen,
      reason,
      reasonError,
      error,
      running,
      blocking: reasonOpen || signOpen,
      setActive,
      setReasonOpen,
      setSignOpen,
      setReason,
      setReasonError,
      setError,
      setRunning,
      start: (transition: TransitionView) => {
        setActive(transition);
        setReason('');
        setError(null);
        setReasonError(undefined);
        setReasonOpen(true);
      },
    }),
    [active, error, reason, reasonError, reasonOpen, running, signOpen],
  );
}
