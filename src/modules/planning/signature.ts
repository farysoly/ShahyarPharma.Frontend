import type { SignaturePayload, SignatureRequest } from './api';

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
