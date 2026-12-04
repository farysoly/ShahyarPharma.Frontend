import { FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Badge, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/** Multi-value lookup field (e.g. item flags) via LookupSelect add + badge list (no platform multiselect). */
export function LookupMultiSelect({
  id,
  label,
  typeCode,
  values,
  onChange,
  disabled,
  error,
}: {
  readonly id: string;
  readonly label: string;
  readonly typeCode: string;
  readonly values: readonly string[];
  readonly onChange: (codes: readonly string[]) => void;
  readonly disabled?: boolean | undefined;
  readonly error?: string | undefined;
}) {
  const { t } = useTranslation();
  const [pending, setPending] = useState('');
  const addPending = () => {
    if (pending === '' || values.includes(pending)) return;
    onChange([...values, pending]);
    setPending('');
  };
  const removeCode = (code: string) => {
    onChange(values.filter((entry) => entry !== code));
  };
  return (
    <FormField id={id} label={label} error={error}>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1">
            <LookupSelect
              id={`${id}-lookup`}
              label=""
              typeCode={typeCode}
              value={pending}
              onChange={setPending}
              disabled={disabled ?? false}
            />
          </div>
          <Button type="button" variant="outline" size="sm" disabled={disabled ?? false} onClick={addPending}>
            {t('masterData.add')}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {values.map((code) => (
            <Badge key={code} variant="outline" className="flex items-center gap-1">
              <span dir="ltr" className="font-mono">
                {code}
              </span>
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground ms-1 text-xs leading-none disabled:opacity-50"
                aria-label={t('masterData.remove')}
                disabled={disabled ?? false}
                onClick={() => {
                  removeCode(code);
                }}
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      </div>
    </FormField>
  );
}
