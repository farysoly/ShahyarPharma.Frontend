export const PLANNING_STEPS = ['sales', 'forecast', 'adjust', 'mps', 'approve', 'batches'] as const;

export type PlanningStepId = (typeof PLANNING_STEPS)[number];

export interface PlanningFlowState {
  readonly forecastExists: boolean;
  readonly hasAdjustments: boolean;
  readonly mpsExists: boolean;
  readonly latestMpsId: number | null;
  readonly latestMpsIsReadOnly: boolean;
}

export type PlanningStepTone = 'done' | 'current' | 'pending';

export function stepTone(
  id: PlanningStepId,
  current: PlanningStepId,
  flow: PlanningFlowState,
): PlanningStepTone {
  if (id === current) return 'current';
  if (isStepDone(id, flow)) return 'done';
  return 'pending';
}

function isStepDone(id: PlanningStepId, flow: PlanningFlowState): boolean {
  switch (id) {
    case 'sales':
      return flow.forecastExists;
    case 'forecast':
      return flow.forecastExists;
    case 'adjust':
      return flow.hasAdjustments || flow.mpsExists;
    case 'mps':
      return flow.mpsExists;
    case 'approve':
      return flow.latestMpsIsReadOnly;
    case 'batches':
      return flow.latestMpsIsReadOnly;
    default: {
      const _never: never = id;
      return _never;
    }
  }
}

export interface PlanningNextAction {
  readonly labelKey: string;
  readonly to: '/planning/forecasts' | '/planning/mps' | '/planning/mps/$mpsId' | '/planning/planned-batches';
  readonly mpsId?: number;
}

export function nextAction(current: PlanningStepId, flow: PlanningFlowState): PlanningNextAction | null {
  switch (current) {
    case 'sales':
      return { labelKey: 'planning.flow.goForecast', to: '/planning/forecasts' };
    case 'forecast':
      return flow.forecastExists ? { labelKey: 'planning.flow.goMps', to: '/planning/mps' } : null;
    case 'adjust':
      return { labelKey: 'planning.flow.goMps', to: '/planning/mps' };
    case 'mps':
      return flow.latestMpsId === null
        ? null
        : {
            labelKey: 'planning.flow.goMpsDetail',
            to: '/planning/mps/$mpsId',
            mpsId: flow.latestMpsId,
          };
    case 'approve':
      return flow.latestMpsIsReadOnly
        ? { labelKey: 'planning.flow.goBatches', to: '/planning/planned-batches' }
        : null;
    case 'batches':
      return null;
    default: {
      const _never: never = current;
      return _never;
    }
  }
}

export function currentStepOnForecastPage(flow: PlanningFlowState): PlanningStepId {
  return flow.forecastExists ? 'adjust' : 'forecast';
}

export function currentStepOnMpsDetail(isReadOnly: boolean): PlanningStepId {
  return isReadOnly ? 'approve' : 'mps';
}
