// Permission codes (Planning area) for UI gating only; the server stays authoritative.
export const PLANNING_PERMISSIONS = {
  salesView: 'Planning.Sales.View',
  salesManage: 'Planning.Sales.Manage',
  parameterManage: 'Planning.Parameter.Manage',
  forecastView: 'Planning.Forecast.View',
  forecastRun: 'Planning.Forecast.Run',
  forecastAdjust: 'Planning.Forecast.Adjust',
  mpsView: 'Planning.Mps.View',
  mpsManage: 'Planning.Mps.Manage',
  mpsApprove: 'Planning.Mps.Approve',
  batchView: 'Planning.Batch.View',
  batchFirm: 'Planning.Batch.Firm',
} as const;

export const MPS_VERSION_ENTITY = 'Planning.MpsVersion';
export const PLANNED_BATCH_ENTITY = 'Planning.PlannedBatch';
export const SALES_HISTORY_ENTITY = 'Planning.SalesHistory';
export const FORECAST_ENTITY = 'Planning.Forecast';
