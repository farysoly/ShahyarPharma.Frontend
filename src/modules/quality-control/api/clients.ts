import {
  qualityControlCreateDecision,
  qualityControlCreateOos,
  qualityControlCreateSample,
  qualityControlCreateTestResult,
  qualityControlGetOos,
  qualityControlGetQueue,
  qualityControlGetSample,
  qualityControlListDecisions,
  qualityControlListOos,
  qualityControlListSampleSpecTests,
  qualityControlListSamples,
  qualityControlListTestResults,
  qualityControlTransitionOos,
  qualityControlUpdateTestResult,
} from '../../../shared/api/generated/endpoints';

/** @api-client quality_control_listSamples */
export const listSamples = qualityControlListSamples;
/** @api-client quality_control_getSample */
export const getSample = qualityControlGetSample;
/** @api-client quality_control_createSample */
export const createSample = qualityControlCreateSample;
/** @api-client quality_control_listSampleSpecTests */
export const listSampleSpecTests = qualityControlListSampleSpecTests;
/** @api-client quality_control_listTestResults */
export const listTestResults = qualityControlListTestResults;
/** @api-client quality_control_createTestResult */
export const createTestResult = qualityControlCreateTestResult;
/** @api-client quality_control_updateTestResult */
export const updateTestResult = qualityControlUpdateTestResult;
/** @api-client quality_control_createDecision */
export const createQcDecision = qualityControlCreateDecision;
/** @api-client quality_control_listDecisions */
export const listQcDecisions = qualityControlListDecisions;
/** @api-client quality_control_listOos */
export const listOos = qualityControlListOos;
/** @api-client quality_control_getOos */
export const getOos = qualityControlGetOos;
/** @api-client quality_control_createOos */
export const createOos = qualityControlCreateOos;
/** @api-client quality_control_transitionOos */
export const transitionOos = qualityControlTransitionOos;
/** @api-client quality_control_getQueue */
export const getQcQueue = qualityControlGetQueue;
