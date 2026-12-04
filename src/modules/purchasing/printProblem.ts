import { ApiError, isApiError, problemMessage } from '@shahyar/api';

export function printProblemMessage(value: unknown): string {
  if (isApiError(value)) return problemMessage(value);
  if (value !== null && typeof value === 'object' && 'code' in value) {
    const body = value as {
      code?: unknown;
      status?: unknown;
      params?: unknown;
      correlationId?: unknown;
    };
    if (typeof body.code === 'string') {
      return problemMessage(
        new ApiError({
          status: typeof body.status === 'number' ? body.status : 0,
          code: body.code,
          params:
            body.params !== null && typeof body.params === 'object'
              ? (body.params as Record<string, unknown>)
              : {},
          errors: null,
          correlationId: typeof body.correlationId === 'string' ? body.correlationId : null,
        }),
      );
    }
  }
  return problemMessage(value);
}
