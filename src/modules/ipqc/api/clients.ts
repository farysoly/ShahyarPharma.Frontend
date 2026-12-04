import {
  ipqcCreateDecision,
  ipqcCreateOutcomeEffect,
  ipqcDecideDecision,
  ipqcGetDecision,
  ipqcGetQueue,
  ipqcListDecisions,
  ipqcListOutcomeEffects,
  ipqcSetOutcomeEffectActive,
  ipqcTransitionDecision,
  ipqcUpdateOutcomeEffect,
} from '../../../shared/api/generated/endpoints';

/** @api-client ipqc_listDecisions */
export const listIpqcDecisions = ipqcListDecisions;
/** @api-client ipqc_getDecision */
export const getIpqcDecision = ipqcGetDecision;
/** @api-client ipqc_getQueue */
export const getIpqcQueue = ipqcGetQueue;
/** @api-client ipqc_createDecision */
export const createIpqcDecision = ipqcCreateDecision;
/** @api-client ipqc_decideDecision */
export const decideIpqcDecision = ipqcDecideDecision;
/** @api-client ipqc_transitionDecision */
export const transitionIpqcDecision = ipqcTransitionDecision;
/** @api-client ipqc_listOutcomeEffects */
export const listOutcomeEffects = ipqcListOutcomeEffects;
/** @api-client ipqc_createOutcomeEffect */
export const createOutcomeEffect = ipqcCreateOutcomeEffect;
/** @api-client ipqc_updateOutcomeEffect */
export const updateOutcomeEffect = ipqcUpdateOutcomeEffect;
/** @api-client ipqc_setOutcomeEffectActive */
export const setOutcomeEffectActive = ipqcSetOutcomeEffectActive;
