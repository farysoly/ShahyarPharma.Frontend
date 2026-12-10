import { problemMessage } from '@shahyar/api';
import { type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import type { ReactNode } from 'react';

import type { IntegrityView, TransitionView } from '../api';
import { TransitionActionDialogs } from './TransitionActionDialogs';
import { useTransitionOverlay, type OverlayParts, type TransitionOverlayState } from './useTransitionOverlay';

export function TransitionActions({
  integrity,
  transitions,
  labelFor,
  pending = false,
  onTransition,
  onRecordChanged,
  overlay: overlayProp,
  parts = 'all',
  size = 'sm',
  errorAction,
}: {
  readonly integrity?: IntegrityView | null | undefined;
  readonly transitions: readonly TransitionView[];
  readonly labelFor: (tr: TransitionView) => string;
  readonly pending?: boolean;
  readonly onTransition: (args: {
    code: string;
    reason: string;
    signature?: SignaturePayload;
  }) => Promise<unknown>;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState | undefined;
  readonly parts?: OverlayParts | undefined;
  readonly size?: 'default' | 'sm' | undefined;
  readonly errorAction?: ReactNode;
}) {
  const internal = useTransitionOverlay();
  const overlay = overlayProp ?? internal;
  const busy = pending || overlay.running;
  const showOuterError = overlay.error !== null && !overlay.reasonOpen && !overlay.signOpen;
  const showButtons = parts !== 'dialogs';
  const showDialogs = parts !== 'buttons';
  return (
    <>
      {showButtons && showOuterError && (
        <Alert variant="destructive" className="w-full">
          {problemMessage(overlay.error)}
          {errorAction === undefined ? null : <div className="mt-2">{errorAction}</div>}
        </Alert>
      )}
      {showButtons &&
        transitions.map((tr) => (
          <Button
            key={tr.code}
            variant="outline"
            size={size}
            disabled={busy}
            onClick={() => {
              overlay.start(tr);
            }}
          >
            {labelFor(tr)}
          </Button>
        ))}
      {showDialogs && (
        <TransitionActionDialogs
          overlay={overlay}
          integrity={integrity}
          labelFor={labelFor}
          pending={pending}
          onTransition={onTransition}
          onRecordChanged={onRecordChanged}
        />
      )}
    </>
  );
}

export type { OverlayParts, TransitionOverlayState };
