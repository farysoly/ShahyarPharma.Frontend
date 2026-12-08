import {
  planningAdjustForecast,
  planningBulkUpsertSalesHistory,
  planningCalculateMps,
  planningCreateMps,
  planningDeleteDemandSignal,
  planningGetForecasts,
  planningGetImportTemplate,
  planningGetMps,
  planningGetSalesHistory,
  planningGetWorkbench,
  planningGetWorkbenchProduct,
  planningImportSalesHistory,
  planningListDemandSignals,
  planningListMps,
  planningListMpsPlannedBatches,
  planningListParameters,
  planningListPlannedBatches,
  planningListStockouts,
  planningRunForecast,
  planningSetParameter,
  planningSetProductForecastMethod,
  planningSetStockoutOverride,
  planningTransitionMps,
  planningTransitionPlannedBatch,
  planningUpdateMpsLines,
  planningUpsertDemandSignal,
  planningUpsertSalesHistory,
} from '../../../shared/api/generated/endpoints';

/** @api-client planning_getSalesHistory */
export const getSalesHistory = planningGetSalesHistory;
/** @api-client planning_upsertSalesHistory */
export const upsertSalesHistory = planningUpsertSalesHistory;
/** @api-client planning_getImportTemplate */
export const getSalesHistoryImportTemplate = planningGetImportTemplate;
/** @api-client planning_bulkUpsertSalesHistory */
export const bulkUpsertSalesHistory = planningBulkUpsertSalesHistory;
/** @api-client planning_importSalesHistory */
export const importSalesHistory = planningImportSalesHistory;
/** @api-client planning_listParameters */
export const listPlanningParameters = planningListParameters;
/** @api-client planning_setParameter */
export const setPlanningParameter = planningSetParameter;
/** @api-client planning_getForecasts */
export const getForecasts = planningGetForecasts;
/** @api-client planning_getWorkbench */
export const getForecastWorkbench = planningGetWorkbench;
/** @api-client planning_getWorkbenchProduct */
export const getForecastWorkbenchProduct = planningGetWorkbenchProduct;
/** @api-client planning_runForecast */
export const runForecast = planningRunForecast;
/** @api-client planning_adjustForecast */
export const adjustForecast = planningAdjustForecast;
/** @api-client planning_setProductForecastMethod */
export const setProductForecastMethod = planningSetProductForecastMethod;
/** @api-client planning_listDemandSignals */
export const listDemandSignals = planningListDemandSignals;
/** @api-client planning_upsertDemandSignal */
export const upsertDemandSignal = planningUpsertDemandSignal;
/** @api-client planning_deleteDemandSignal */
export const deleteDemandSignal = planningDeleteDemandSignal;
/** @api-client planning_listStockouts */
export const listStockouts = planningListStockouts;
/** @api-client planning_setStockoutOverride */
export const setStockoutOverride = planningSetStockoutOverride;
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
