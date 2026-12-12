import { http } from '@shahyar/api';

import {
  productionCreateProcessDefinition,
  productionCreateProcessParameter,
  productionCreateProcessRecord,
  productionCreateReading,
  productionCreateWaste,
  productionGetBatch,
  productionGetPackaging,
  productionGetProcessDefinition,
  productionGetProcessRecord,
  productionGetWasteReport,
  productionGetYield,
  productionGetYieldPreview,
  productionListBatches,
  productionListHolds,
  productionListProcessDefinitions,
  productionListProcessRecords,
  productionListReadings,
  productionListWaste,
  productionPlaceHold,
  productionReleaseHold,
  productionSavePackaging,
  productionSetProcessDefinitionActive,
  productionStartBatch,
  productionTransitionBatch,
  productionUpdateProcessDefinition,
  productionUpdateProcessParameter,
  productionVerifyProcessRecord,
} from '../../../shared/api/generated/endpoints';

/** @api-client production_listProcessDefinitions */
export const listProcessDefinitions = productionListProcessDefinitions;
/** @api-client production_getProcessDefinition */
export const getProcessDefinition = productionGetProcessDefinition;
/** @api-client production_createProcessDefinition */
export const createProcessDefinition = productionCreateProcessDefinition;
/** @api-client production_updateProcessDefinition */
export const updateProcessDefinition = productionUpdateProcessDefinition;
/** @api-client production_setProcessDefinitionActive */
export const setProcessDefinitionActive = productionSetProcessDefinitionActive;
/** @api-client production_createProcessParameter */
export const createProcessParameter = productionCreateProcessParameter;
/** @api-client production_updateProcessParameter */
export const updateProcessParameter = productionUpdateProcessParameter;
/** @api-client production_listBatches */
export const listProductionBatches = productionListBatches;
/** @api-client production_getBatch */
export const getProductionBatch = productionGetBatch;
/** @api-client production_startBatch */
export const startProductionBatch = productionStartBatch;
/** @api-client production_transitionBatch */
export const transitionProductionBatch = productionTransitionBatch;
/** @api-client production_getProcessRecord */
export const getProcessRecord = productionGetProcessRecord;
/** @api-client production_listProcessRecords */
export const listProcessRecords = productionListProcessRecords;
/** @api-client production_createProcessRecord */
export const createProcessRecord = productionCreateProcessRecord;
/** @api-client production_verifyProcessRecord */
export const verifyProcessRecord = productionVerifyProcessRecord;
/** @api-client production_listReadings */
export const listReadings = productionListReadings;
/** @api-client production_createReading */
export const createReading = productionCreateReading;
/** @api-client production_listWaste */
export const listWaste = productionListWaste;
/** @api-client production_createWaste */
export const createWaste = productionCreateWaste;
/** @api-client production_getPackaging */
export const getPackaging = productionGetPackaging;
/** @api-client production_savePackaging */
export const savePackaging = productionSavePackaging;
/** @api-client production_getYield */
export const getYield = productionGetYield;
/** @api-client production_getYieldPreview */
export const getYieldPreview = productionGetYieldPreview;
/** @api-client production_listHolds */
export const listHolds = productionListHolds;
/** @api-client production_placeHold */
export const placeHold = productionPlaceHold;
/** @api-client production_releaseHold */
export const releaseHold = productionReleaseHold;
/** @api-client production_getWasteReport */
export const getWasteReport = productionGetWasteReport;

export interface YieldSettingsView {
  readonly id: number;
  readonly warningLimitPct: string | null;
  readonly rowVersion: string;
}

export interface UpdateYieldSettingsRequest {
  readonly warningLimitPct: string;
  readonly changeReason: string | null;
}

/** @api-client production_getYieldSettings */
export const getYieldSettings = (init?: RequestInit) =>
  http<YieldSettingsView>('/v1/production/yield-settings', init);

/** @api-client production_updateYieldSettings */
export const updateYieldSettings = (body: UpdateYieldSettingsRequest, init?: RequestInit) =>
  http<unknown>('/v1/production/yield-settings', {
    ...init,
    method: 'PUT',
    headers: (() => {
      const headers = new Headers(init?.headers);
      headers.set('Content-Type', 'application/json');
      return headers;
    })(),
    body: JSON.stringify(body),
  });
