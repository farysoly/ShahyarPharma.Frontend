import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { productionIfMatch } from '../http-helpers';
import {
  createProcessDefinition,
  createProcessParameter,
  getProcessDefinition,
  listProcessDefinitions,
  setProcessDefinitionActive,
  updateProcessDefinition,
  updateProcessParameter,
} from './clients';
import { invalidateProductionQueries } from '../invalidateQueries';
import { PRODUCTION_DEFINITIONS_KEY } from '../queryKeys';
import type {
  CreateProcessParameterDefinitionRequest,
  CreateProcessStepDefinitionCommand,
  ProductionListProcessDefinitionsParams,
  SetProcessStepDefinitionActiveRequest,
  UpdateProcessParameterDefinitionRequest,
  UpdateProcessStepDefinitionRequest,
} from './types';

function useInvalidateProduction() {
  const queryClient = useQueryClient();
  return () => invalidateProductionQueries(queryClient);
}

/** @api-hook production_listProcessDefinitions */
export function useProcessDefinitions(params: ProductionListProcessDefinitionsParams) {
  return useQuery({
    queryKey: [...PRODUCTION_DEFINITIONS_KEY, 'list', params],
    queryFn: ({ signal }) => listProcessDefinitions(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook production_getProcessDefinition */
export function useProcessDefinition(id: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_DEFINITIONS_KEY, 'one', id],
    queryFn: ({ signal }) => getProcessDefinition(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook production_createProcessDefinition */
export function useCreateProcessDefinition() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (body: CreateProcessStepDefinitionCommand) => createProcessDefinition(body),
    onSettled: invalidate,
  });
}

/** @api-hook production_updateProcessDefinition */
export function useUpdateProcessDefinition() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateProcessStepDefinitionRequest }) =>
      updateProcessDefinition(v.id, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook production_setProcessDefinitionActive */
export function useSetProcessDefinitionActive() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: SetProcessStepDefinitionActiveRequest }) =>
      setProcessDefinitionActive(v.id, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook production_createProcessParameter */
export function useCreateProcessParameter() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: CreateProcessParameterDefinitionRequest }) =>
      createProcessParameter(v.id, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook production_updateProcessParameter */
export function useUpdateProcessParameter() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: {
      id: number;
      parameterId: number;
      rowVersion: string;
      body: UpdateProcessParameterDefinitionRequest;
    }) => updateProcessParameter(v.id, v.parameterId, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
