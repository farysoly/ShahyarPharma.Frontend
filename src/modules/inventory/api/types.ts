// Re-exports for Inventory API (MVP-1e). Inventory-specific model types appear after openapi includes /v1/inventory/* (api:sync + api:gen).
export type {
  AuditStampView,
  IntegrityView,
  SignatureReceiptView,
  TransitionView,
} from '../../../shared/api/generated/model';

export type { SignaturePayload } from '@shahyar/gmp';
export type { SignatureRequest } from '../../../shared/api/generated/model/signatureRequest';