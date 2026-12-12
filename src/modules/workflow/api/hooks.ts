import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  activateStatus,
  activateStatusSet,
  activateTransition,
  createStatus,
  createStatusSet,
  createTransition,
  deactivateStatus,
  deactivateStatusSet,
  deactivateTransition,
  getStatusHistory,
  getStatusSet,
  listPermissionOptions,
  listSignatureMeanings,
  listStatusSets,
  updateStatus,
  updateStatusSet,
  updateTransition,
} from './clients';
import type {
  CreateStatusRequest,
  CreateStatusSetCommand,
  CreateTransitionRequest,
  DeactivateStatusSetRequest,
  UpdateStatusRequest,
  UpdateStatusSetRequest,
  UpdateTransitionRequest,
  WorkflowGetStatusHistoryParams,
  WorkflowListStatusSetsParams,
  ActivateStatusRequest,
  ActivateTransitionRequest,
  DeactivateStatusRequest,
  DeactivateTransitionRequest,
} from './types';
import { workflowIfMatch } from '../http-helpers';
import { invalidateWorkflowQueries } from '../invalidateQueries';
import { WORKFLOW_HISTORY_KEY, WORKFLOW_KEY } from '../queryKeys';

/** @api-hook workflow_listStatusSets */
export function useStatusSets(params: WorkflowListStatusSetsParams, enabled = true) {
  return useQuery({
    queryKey: [...WORKFLOW_KEY, 'status-sets', 'list', params],
    queryFn: ({ signal }) => listStatusSets(params, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** @api-hook workflow_getStatusSet */
export function useStatusSet(id: number | null, enabled = true) {
  return useQuery({
    queryKey: [...WORKFLOW_KEY, 'status-sets', 'one', id],
    queryFn: ({ signal }) => getStatusSet(id ?? 0, { signal }),
    enabled: enabled && id !== null,
    staleTime: 0,
  });
}

function useInvalidateWorkflow() {
  const queryClient = useQueryClient();
  return () => {
    invalidateWorkflowQueries(queryClient);
  };
}

/** @api-hook workflow_createStatusSet */
export function useCreateStatusSet() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (command: CreateStatusSetCommand) => createStatusSet(command),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_updateStatusSet */
export function useUpdateStatusSet() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateStatusSetRequest }) =>
      updateStatusSet(v.id, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_activateStatusSet */
export function useActivateStatusSet() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; changeReason: string }) =>
      activateStatusSet(v.id, { changeReason: v.changeReason }, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_deactivateStatusSet */
export function useDeactivateStatusSet() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: DeactivateStatusSetRequest }) =>
      deactivateStatusSet(v.id, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_createStatus */
export function useCreateStatus() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { setId: number; rowVersion: string; body: CreateStatusRequest }) =>
      createStatus(v.setId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_updateStatus */
export function useUpdateStatus() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { setId: number; statusId: number; rowVersion: string; body: UpdateStatusRequest }) =>
      updateStatus(v.setId, v.statusId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_createTransition */
export function useCreateTransition() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { setId: number; rowVersion: string; body: CreateTransitionRequest }) =>
      createTransition(v.setId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_updateTransition */
export function useUpdateTransition() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: {
      setId: number;
      transitionId: number;
      rowVersion: string;
      body: UpdateTransitionRequest;
    }) => updateTransition(v.setId, v.transitionId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_activateStatus */
export function useActivateStatus() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { setId: number; statusId: number; rowVersion: string; body: ActivateStatusRequest }) =>
      activateStatus(v.setId, v.statusId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_deactivateStatus */
export function useDeactivateStatus() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: { setId: number; statusId: number; rowVersion: string; body: DeactivateStatusRequest }) =>
      deactivateStatus(v.setId, v.statusId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_activateTransition */
export function useActivateTransition() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: {
      setId: number;
      transitionId: number;
      rowVersion: string;
      body: ActivateTransitionRequest;
    }) => activateTransition(v.setId, v.transitionId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook workflow_deactivateTransition */
export function useDeactivateTransition() {
  const invalidate = useInvalidateWorkflow();
  return useMutation({
    mutationFn: (v: {
      setId: number;
      transitionId: number;
      rowVersion: string;
      body: DeactivateTransitionRequest;
    }) => deactivateTransition(v.setId, v.transitionId, v.body, workflowIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @ui-hook */
export function useTransitionPermissionOptions(currentPermissionCode?: string) {
  return useQuery({
    queryKey: [...WORKFLOW_KEY, 'lookups', 'permissions'],
    queryFn: ({ signal }) => listPermissionOptions({ signal }),
    staleTime: 60_000,
    select: (items) => {
      const options = items
        .map((p) => ({ value: p.code, label: `${p.code} — ${p.title}` }))
        .sort((a, b) => a.value.localeCompare(b.value));
      if (
        currentPermissionCode !== undefined &&
        currentPermissionCode !== '' &&
        !options.some((o) => o.value === currentPermissionCode)
      ) {
        return [{ value: currentPermissionCode, label: currentPermissionCode }, ...options];
      }

      return options;
    },
  });
}

/** @ui-hook */
export function useSignatureMeaningOptions() {
  return useQuery({
    queryKey: [...WORKFLOW_KEY, 'lookups', 'signature-meanings'],
    queryFn: ({ signal }) => listSignatureMeanings({ signal }),
    staleTime: 60_000,
    select: (items) => [
      { value: '', label: '—' },
      ...items.map((m) => ({ value: m.code, label: `${m.code} — ${m.title}` })),
    ],
  });
}

/** @api-hook workflow_getStatusHistory */
export function useStatusHistory(
  entityType: string,
  entityId: number | null,
  params?: WorkflowGetStatusHistoryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: [...WORKFLOW_HISTORY_KEY, entityType, entityId, params],
    queryFn: ({ signal }) => getStatusHistory(entityType, entityId ?? 0, params, { signal }),
    enabled: enabled && entityId !== null,
  });
}
