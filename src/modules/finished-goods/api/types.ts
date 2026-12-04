// Re-exports for FinishedGoods API (MVP-1f FG Lot + MVP-1g ER/DN). Domain models appear after openapi includes /v1/finished-goods/* (api:sync + api:gen).
export type {
  AuditStampView,
  IntegrityView,
  SignatureReceiptView,
  TransitionView,
} from '../../../shared/api/generated/model';

export type { SignaturePayload } from '@shahyar/gmp';
export type { SignatureRequest } from '../../../shared/api/generated/model/signatureRequest';