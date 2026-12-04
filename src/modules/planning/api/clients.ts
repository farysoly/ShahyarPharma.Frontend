import {
  planningAdjustForecast,
  planningCalculateMps,
  planningCreateMps,
  planningGetForecasts,
  planningGetMps,
  planningGetSalesHistory,
  planningListMps,
  planningListMpsPlannedBatches,
  planningListParameters,
  planningListPlannedBatches,
  planningRunForecast,
  planningSetParameter,
  planningSetProductForecastMethod,
  planningTransitionMps,
  planningTransitionPlannedBatch,
  planningUpdateMpsLines,
  planningUpsertSalesHistory,
} from '../../../shared/api/generated/endpoints';

/** @api-client planning_getSalesHistory */
export const getSalesHistory = planningGetSalesHistory;
/** @api-client planning_upsertSalesHistory */
export const upsertSalesHistory = planningUpsertSalesHistory;
/** @api-client planning_listParameters */
export const listPlanningParameters = planningListParameters;
/** @api-client planning_setParameter */
export const setPlanningParameter = planningSetParameter;
/** @api-client planning_getForecasts */
export const getForecasts = planningGetForecasts;
/** @api-client planning_runForecast */
export const runForecast = planningRunForecast;
/** @api-client planning_adjustForecast */
export const adjustForecast = planningAdjustForecast;
/** @api-client planning_setProductForecastMethod */
export const setProductForecastMethod = planningSetProductForecastMethod;
/** @api-client planning_listMps */
export const listMps = planningListMps;
/** @api-client planning_createMps */
export const createMps = planningCreateMps;
/** @api-client planning_getMps */
export const getMps = planningGetMps;
/** @api-client planning_calculateMps */
export const calculateMps = planningCalculateMps;
/** @api-client planning_updateMpsLines */
export const updateMpsLines = planningUpdateMpsLines;
/** @api-client planning_transitionMps */
export const transitionMps = planningTransitionMps;
/** @api-client planning_transitionPlannedBatch */
export const transitionPlannedBatch = planningTransitionPlannedBatch;
/** @api-client planning_listPlannedBatches */
export const listPlannedBatches = planningListPlannedBatches;
/** @api-client planning_listMpsPlannedBatches */
export const listMpsPlannedBatches = planningListMpsPlannedBatches;
