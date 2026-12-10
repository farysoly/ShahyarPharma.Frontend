import { ApiError, isApiError, problemMessage } from '@shahyar/api';
import { errorText, i18n } from '@shahyar/lib';

const FORMULA_EXPLOSION_FAILED = 'mrp.run.formula_explosion_failed';

export function explosionReasonText(error: unknown): string {
  if (!isApiError(error) || error.code !== FORMULA_EXPLOSION_FAILED) {
    return problemMessage(error);
  }

  const raw = error.problem.params['explosionCode'];
  const explosionCode = typeof raw === 'string' ? raw : '';
  const reason =
    explosionCode !== '' && i18n.exists(`error:${explosionCode}`)
      ? errorText(explosionCode)
      : i18n.t('mrp.runs.explosionReasonUnknown');

  return problemMessage(
    new ApiError({
      ...error.problem,
      params: { ...error.problem.params, explosionCode: reason },
    }),
  );
}
