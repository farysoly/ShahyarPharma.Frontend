import {
  qualityAssuranceAllowMinorRelease,
  qualityAssuranceCloseDeviation,
  qualityAssuranceCreateDeviation,
  qualityAssuranceCreateDeviationFromIpqc,
  qualityAssuranceGetBatchReleaseChecklist,
  qualityAssuranceGetDeviation,
  qualityAssuranceGetDeviationAllowedTransitions,
  qualityAssuranceListPendingIpqc,
  qualityAssuranceListReleaseDecisions,
  qualityAssuranceRecordReleaseDecision,
  qualityAssuranceSearchDeviations,
  qualityAssuranceTransitionDeviation,
  qualityAssuranceUpdateDeviation,
} from '../../../shared/api/generated/endpoints';

/** @api-client quality_assurance_searchDeviations */
export const searchDeviations = qualityAssuranceSearchDeviations;
/** @api-client quality_assurance_getDeviation */
export const getDeviation = qualityAssuranceGetDeviation;
/** @api-client quality_assurance_updateDeviation */
export const updateDeviation = qualityAssuranceUpdateDeviation;
/** @api-client quality_assurance_getDeviationAllowedTransitions */
export const getDeviationAllowedTransitions = qualityAssuranceGetDeviationAllowedTransitions;
/** @api-client quality_assurance_transitionDeviation */
export const transitionDeviation = qualityAssuranceTransitionDeviation;
/** @api-client quality_assurance_createDeviation */
export const createDeviation = qualityAssuranceCreateDeviation;
/** @api-client quality_assurance_closeDeviation */
export const closeDeviation = qualityAssuranceCloseDeviation;
/** @api-client quality_assurance_listPendingIpqc */
export const listPendingIpqc = qualityAssuranceListPendingIpqc;
/** @api-client quality_assurance_createDeviationFromIpqc */
export const createDeviationFromIpqc = qualityAssuranceCreateDeviationFromIpqc;
/** @api-client quality_assurance_allowMinorRelease */
export const allowMinorRelease = qualityAssuranceAllowMinorRelease;
/** @api-client quality_assurance_getBatchReleaseChecklist */
export const getBatchReleaseChecklist = qualityAssuranceGetBatchReleaseChecklist;
/** @api-client quality_assurance_listReleaseDecisions */
export const listReleaseDecisions = qualityAssuranceListReleaseDecisions;
/** @api-client quality_assurance_recordReleaseDecision */
export const recordReleaseDecision = qualityAssuranceRecordReleaseDecision;
