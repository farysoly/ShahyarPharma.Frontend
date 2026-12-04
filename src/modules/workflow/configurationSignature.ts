import { isApiError } from '@shahyar/api';
import type { SignaturePayload } from '@shahyar/gmp';

import type { SignatureRequest, StatusSetDetailView } from './api/types';

const CONFIGURATION_REQUIRES_APPROVAL = 'workflow.status_set.configuration_change_requires_approval';

export function isConfigurationSignatureRequired(error: unknown): boolean {
  return (
    isApiError(error) &&
    (error.code === 'signature.required' || error.code === CONFIGURATION_REQUIRES_APPROVAL)
  );
}

export function configurationSignatureMeaning(set: StatusSetDetailView): string | undefined {
  const code = set.configurationSignatureMeaning;
  if (code === undefined || code === null || code === '') {
    return undefined;
  }

  return code;
}

export function toSignatureRequest(payload: SignaturePayload): SignatureRequest {
  return {
    meaningCode: payload.meaningCode,
    password: payload.password,
    pin: payload.pin,
    reason: payload.reason,
    recordVersion: payload.recordVersion,
    recordHash: payload.recordHash,
  };
}
