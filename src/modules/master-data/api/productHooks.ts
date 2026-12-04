import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  createBatchSize,
  deactivateBatchSize,
  getProduct,
  listBatchSizes,
  listProducts,
  updateBatchSize,
  updateProduct,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateBatchSizeRequest,
  ItemActivationRequest,
  MasterDataListProductsParams,
  UpdateBatchSizeRequest,
  UpdateProductRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listProducts */
export function useProducts(params: MasterDataListProductsParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'products', 'list', params],
    queryFn: ({ signal }) => listProducts(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getProduct */
export function useProduct(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'products', 'one', id],
    queryFn: ({ signal }) => getProduct(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_updateProduct */
export function useUpdateProduct() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateProductRequest }) =>
      updateProduct(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_listBatchSizes */
export function useBatchSizes(productId: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'products', 'batch-sizes', productId],
    queryFn: ({ signal }) => listBatchSizes(productId ?? 0, { signal }),
    enabled: productId !== null,
  });
}

/** @api-hook master_data_createBatchSize */
export function useCreateBatchSize() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { productId: number; rowVersion: string; body: CreateBatchSizeRequest }) =>
      createBatchSize(v.productId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateBatchSize */
export function useUpdateBatchSize() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: {
      productId: number;
      batchSizeId: number;
      rowVersion: string;
      body: UpdateBatchSizeRequest;
    }) => updateBatchSize(v.productId, v.batchSizeId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateBatchSize */
export function useDeactivateBatchSize() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: {
      productId: number;
      batchSizeId: number;
      rowVersion: string;
      body: ItemActivationRequest;
    }) => deactivateBatchSize(v.productId, v.batchSizeId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
