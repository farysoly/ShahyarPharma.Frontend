import { PRODUCTION_KEY } from '../../shared/queryKeys';

export { PRODUCTION_KEY };

export const PRODUCTION_DEFINITIONS_KEY = [...PRODUCTION_KEY, 'definitions'] as const;
export const PRODUCTION_BATCHES_KEY = [...PRODUCTION_KEY, 'batches'] as const;
