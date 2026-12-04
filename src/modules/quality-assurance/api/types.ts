// Re-exports for QualityAssurance API (MVP-1g). QA-specific models appear after openapi includes /v1/quality-assurance/* (api:sync + api:gen).
export type {
  AuditStampView,
  IntegrityView,
  SignatureReceiptView,
  TransitionView,
} from '../../../shared/api/generated/model';

export type { SignaturePayload } from '@shahyar/gmp';
export type { SignatureRequest } from '../../../shared/api/generated/model/signatureRequest';
