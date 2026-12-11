import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { WORKFLOW_PERMISSIONS } from './permissions';

export const workflowModule: ModuleDescriptor = {
  key: 'workflow',
  titleFa: 'گردش وضعیت',
};

export const workflowNav: readonly NavItem[] = [
  {
    to: '/settings/workflow/status-sets',
    labelKey: 'nav.workflowStatusSets',
    permission: WORKFLOW_PERMISSIONS.statusSetView,
  },
  {
    to: '/settings/audit-trail',
    labelKey: 'nav.auditTrail',
    permission: WORKFLOW_PERMISSIONS.auditView,
  },
];

export { WORKFLOW_PERMISSIONS, STATUS_SET_ENTITY } from './permissions';
export { WORKFLOW_HISTORY_KEY } from './queryKeys';
export { invalidateWorkflowHistory } from './invalidateQueries';
export { WORKFLOW_SYSTEM_MEANINGS } from './limits';
export const loadStatusSetsPage = () => import('./pages/StatusSetsPage');
export const loadAuditTrailPage = () => import('./pages/AuditTrailPage');
export { TransitionActions } from './components/TransitionActions';
export type { OverlayParts, TransitionOverlayState } from './components/useTransitionOverlay';
export { useTransitionOverlay } from './components/useTransitionOverlay';
export { StatusTimeline } from './components/StatusTimeline';
export { WorkflowPanel } from './components/WorkflowPanel';
export { destinationStatus } from './destinationStatus';
export { useStatusSet, useStatusSets } from './api';
