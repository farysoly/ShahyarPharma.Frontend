import { useState } from 'react';

import { isApiError, problemMessage } from '@shahyar/api';
import type { SignaturePayload } from '@shahyar/gmp';

import type { SignatureRequest, StatusSetDetailView } from '../../api';
import { CHANGE_REASON_MIN_ERROR, isChangeReasonValid } from '../../changeReason';
import {
  configurationSignatureMeaning,
  isConfigurationSignatureRequired,
  toSignatureRequest,
} from '../../configurationSignature';

type LifecycleSignAction = 'activate' | 'deactivate';

interface LifecycleMutateSide {
  readonly isPending: boolean;
  readonly mutate: (
    signature: SignatureRequest | null,
    handlers: { onSuccess: () => void; onError: (error: unknown) => void },
  ) => void;
}

export function useConfigurationLifecycle({
  set,
  changeReason,
  onClose,
  onReasonValidationError,
  activate,
  deactivate,
}: {
  readonly set: StatusSetDetailView;
  readonly changeReason: string;
  readonly onClose: () => void;
  readonly onReasonValidationError: (messageKey: string) => void;
  readonly activate: LifecycleMutateSide;
  readonly deactivate: LifecycleMutateSide;
}) {
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);
  const [signOpen, setSignOpen] = useState(false);
  const [signAction, setSignAction] = useState<LifecycleSignAction>('deactivate');
  const meaningCode = configurationSignatureMeaning(set);
  const busy = activate.isPending || deactivate.isPending;

  const ensureReason = () => {
    if (!isChangeReasonValid(changeReason)) {
      onReasonValidationError(CHANGE_REASON_MIN_ERROR);
      return false;
    }

    return true;
  };

  const handleError = (error: unknown, action: LifecycleSignAction) => {
    if (!isApiError(error)) {
      return;
    }

    setLifecycleError(problemMessage(error));
    if (isConfigurationSignatureRequired(error)) {
      setSignAction(action);
      setSignOpen(true);
    }
  };

  const runDeactivate = (signature: SignatureRequest | null) => {
    if (!ensureReason()) {
      return;
    }

    setLifecycleError(null);
    deactivate.mutate(signature, {
      onSuccess: onClose,
      onError: (error) => {
        handleError(error, 'deactivate');
      },
    });
  };

  const runActivate = (signature: SignatureRequest | null) => {
    if (!ensureReason()) {
      return;
    }

    setLifecycleError(null);
    activate.mutate(signature, {
      onSuccess: onClose,
      onError: (error) => {
        handleError(error, 'activate');
      },
    });
  };

  const onSigned = (payload: SignaturePayload) => {
    const signature = toSignatureRequest(payload);
    if (signAction === 'activate') {
      runActivate(signature);
    } else {
      runDeactivate(signature);
    }
  };

  return {
    lifecycleError,
    signOpen,
    setSignOpen,
    meaningCode,
    busy,
    runActivate,
    runDeactivate,
    onSigned,
  };
}
