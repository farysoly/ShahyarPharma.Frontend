import {
  mrpExecuteMrpRun,
  mrpGetMrpRun,
  mrpGetMrpRunResults,
  mrpListMrpRuns,
  mrpTransitionMrpRun,
} from '../../../shared/api/generated/endpoints';

/** @api-client mrp_listMrpRuns */
export const listMrpRuns = mrpListMrpRuns;
/** @api-client mrp_getMrpRun */
export const getMrpRun = mrpGetMrpRun;
/** @api-client mrp_executeMrpRun */
export const executeMrpRun = mrpExecuteMrpRun;
/** @api-client mrp_getMrpRunResults */
export const getMrpRunResults = mrpGetMrpRunResults;
/** @api-client mrp_transitionMrpRun */
export const transitionMrpRun = mrpTransitionMrpRun;
