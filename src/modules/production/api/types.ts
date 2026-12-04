// Re-exports for Production API (MVP-1f). Production-specific models appear after openapi includes /v1/production/* (api:sync + api:gen).
export type {
  AuditStampView,
  IntegrityView,
  SignatureReceiptView,
  TransitionView,
} from '../../../shared/api/generated/model';

export type { SignaturePayload } from '@shahyar/gmp';
export type { SignatureRequest } from '../../../shared/api/generated/model/signatureRequest';