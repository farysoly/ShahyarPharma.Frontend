import {
  workflowActivateStatus,
  workflowActivateStatusSet,
  workflowActivateTransition,
  workflowCreateStatus,
  workflowCreateStatusSet,
  workflowCreateTransition,
  workflowDeactivateStatus,
  workflowDeactivateStatusSet,
  workflowDeactivateTransition,
  workflowGetStatusHistory,
  workflowGetStatusSet,
  workflowListPermissionOptions,
  workflowListSignatureMeanings,
  workflowListStatusSets,
  workflowUpdateStatus,
  workflowUpdateStatusSet,
  workflowUpdateTransition,
} from '../../../shared/api/generated/endpoints';

/** @api-client workflow_listPermissionOptions */
export const listPermissionOptions = workflowListPermissionOptions;
/** @api-client workflow_listSignatureMeanings */
export const listSignatureMeanings = workflowListSignatureMeanings;
/** @api-client workflow_listStatusSets */
export const listStatusSets = workflowListStatusSets;
/** @api-client workflow_getStatusSet */
export const getStatusSet = workflowGetStatusSet;
/** @api-client workflow_createStatusSet */
export const createStatusSet = workflowCreateStatusSet;
/** @api-client workflow_updateStatusSet */
export const updateStatusSet = workflowUpdateStatusSet;
/** @api-client workflow_activateStatusSet */
export const activateStatusSet = workflowActivateStatusSet;
/** @api-client workflow_deactivateStatusSet */
export const deactivateStatusSet = workflowDeactivateStatusSet;
/** @api-client workflow_createStatus */
export const createStatus = workflowCreateStatus;
/** @api-client workflow_updateStatus */
export const updateStatus = workflowUpdateStatus;
/** @api-client workflow_createTransition */
export const createTransition = workflowCreateTransition;
/** @api-client workflow_updateTransition */
export const updateTransition = workflowUpdateTransition;
/** @api-client workflow_getStatusHistory */
export const getStatusHistory = workflowGetStatusHistory;
/** @api-client workflow_activateStatus */
export const activateStatus = workflowActivateStatus;
/** @api-client workflow_deactivateStatus */
export const deactivateStatus = workflowDeactivateStatus;
/** @api-client workflow_activateTransition */
export const activateTransition = workflowActivateTransition;
/** @api-client workflow_deactivateTransition */
export const deactivateTransition = workflowDeactivateTransition;
