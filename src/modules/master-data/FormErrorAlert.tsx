import { problemMessage } from '@shahyar/api';
import { collectFieldErrors } from '@shahyar/form-fields';
import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { fieldErrorName } from './formErrors';

export function FormErrorAlert({ error }: { readonly error: unknown }) {
  const { t } = useTranslation();
  const fields = collectFieldErrors(error);
  return (
    <Alert variant="destructive">
      <p>{problemMessage(error)}</p>
      {Object.entries(fields).map(([field, text]) => (
        <p key={field}>
          {t('app.fieldError', { field: fieldErrorName(field, (key) => t(key)), message: t(text) })}
        </p>
      ))}
    </Alert>
  );
}
