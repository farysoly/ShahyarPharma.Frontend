import { http } from '@shahyar/api';

import type {
  ChangeReasonBody,
  CreateLookupItemRequest,
  CreateNumberSeriesCommand,
  CreateUnitConversionCommand,
  ListUnitConversionsParams,
  LookupTypeView,
  NumberSeriesView,
  PagedUnitConversions,
  UpdateLookupItemRequest,
  UpdateNumberSeriesRequest,
  UpdateUnitConversionRequest,
} from './types';

function jsonInit(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  return { ...init, headers };
}

function conversionsQuery(params: ListUnitConversionsParams): string {
  const q = new URLSearchParams();
  if (params.page !== undefined) q.set('page', String(params.page));
  if (params.pageSize !== undefined) q.set('pageSize', String(params.pageSize));
  if (params.sort !== undefined && params.sort !== '') q.set('sort', params.sort);
  if (params.unitCode !== undefined && params.unitCode !== '') q.set('unitCode', params.unitCode);
  if (params.isActive !== undefined) q.set('isActive', String(params.isActive));
  const qs = q.toString();
  return qs === '' ? '/v1/reference/unit-conversions' : `/v1/reference/unit-conversions?${qs}`;
}

/** @api-client reference_listNumberSeries */
export const listNumberSeries = (init?: RequestInit) =>
  http<readonly NumberSeriesView[]>('/v1/reference/number-series', init);

/** @api-client reference_createNumberSeries */
export const createNumberSeries = (body: CreateNumberSeriesCommand) =>
  http<number>('/v1/reference/number-series', jsonInit({ method: 'POST', body: JSON.stringify(body) }));

/** @api-client reference_updateNumberSeries */
export const updateNumberSeries = (id: number, body: UpdateNumberSeriesRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/number-series/${String(id)}`,
    jsonInit({ ...init, method: 'PUT', body: JSON.stringify(body) }),
  );

/** @api-client reference_activateNumberSeries */
export const activateNumberSeries = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/number-series/${String(id)}/activate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_deactivateNumberSeries */
export const deactivateNumberSeries = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/number-series/${String(id)}/deactivate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_listLookupTypes */
export const listLookupTypes = (init?: RequestInit) =>
  http<readonly LookupTypeView[]>('/v1/reference/lookups', init);

/** @api-client reference_createLookupItem */
export const createLookupItem = (typeCode: string, body: CreateLookupItemRequest) =>
  http<number>(
    `/v1/reference/lookups/${encodeURIComponent(typeCode)}/items`,
    jsonInit({ method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_updateLookupItem */
export const updateLookupItem = (id: number, body: UpdateLookupItemRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/lookup-items/${String(id)}`,
    jsonInit({ ...init, method: 'PUT', body: JSON.stringify(body) }),
  );

/** @api-client reference_activateLookupItem */
export const activateLookupItem = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/lookup-items/${String(id)}/activate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_deactivateLookupItem */
export const deactivateLookupItem = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/lookup-items/${String(id)}/deactivate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_listUnitConversions */
export const listUnitConversions = (params: ListUnitConversionsParams, init?: RequestInit) =>
  http<PagedUnitConversions>(conversionsQuery(params), init);

/** @api-client reference_createUnitConversion */
export const createUnitConversion = (body: CreateUnitConversionCommand) =>
  http<number>('/v1/reference/unit-conversions', jsonInit({ method: 'POST', body: JSON.stringify(body) }));

/** @api-client reference_updateUnitConversion */
export const updateUnitConversion = (id: number, body: UpdateUnitConversionRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/unit-conversions/${String(id)}`,
    jsonInit({ ...init, method: 'PUT', body: JSON.stringify(body) }),
  );

/** @api-client reference_activateUnitConversion */
export const activateUnitConversion = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/unit-conversions/${String(id)}/activate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client reference_deactivateUnitConversion */
export const deactivateUnitConversion = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/reference/unit-conversions/${String(id)}/deactivate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );
