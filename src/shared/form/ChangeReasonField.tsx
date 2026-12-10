import { FormField } from '@shahyar/form-fields';
import { Button, Textarea } from '@shahyar/ui';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CHANGE_REASON_MIN_LENGTH } from './changeReasonMinLength';
import { CHANGE_REASON_QUICK_PICK_KEYS } from './changeReasonQuickPicks';

const OTHER_KEY = 'shared.reason.other';

export function ChangeReasonField({
  id,
  value,
  onChange,
  error,
  required = false,
  submitted = false,
  label,
  disabled,
}: {
  readonly id: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error?: string | undefined;
  readonly required?: boolean;
  readonly submitted?: boolean;
  readonly label?: string;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [touched, setTouched] = useState(false);
  const [attempted, setAttempted] = useState(false);
  useEffect(() => {
    const form = inputRef.current?.form ?? null;
    if (form === null) return;
    const onSubmit = () => {
      setAttempted(true);
    };
    form.addEventListener('submit', onSubmit);
    return () => {
      form.removeEventListener('submit', onSubmit);
    };
  }, []);
  const trimmed = value.trim();
  const tooShort = trimmed.length < CHANGE_REASON_MIN_LENGTH;
  const reveal = touched || attempted || submitted;
  const localError =
    reveal && (trimmed.length > 0 || required) && tooShort
      ? t('error:workflow.changeReasonMinLength')
      : undefined;
  const shown = error !== undefined && error !== '' ? error : localError;
  return (
    <div className="col-span-full grid gap-4 border-t border-border pt-4">
      <FormField id={id} label={label ?? t('shared.reason.label')} required={required} error={shown}>
        <Textarea
          ref={inputRef}
          id={id}
          maxLength={500}
          disabled={disabled}
          aria-invalid={shown !== undefined}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          onBlur={() => {
            setTouched(true);
          }}
        />
      </FormField>
      <div className="flex flex-wrap gap-1.5">
        {CHANGE_REASON_QUICK_PICK_KEYS.map((key) => (
          <Button
            key={key}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => {
              if (key === OTHER_KEY) {
                inputRef.current?.focus();
                return;
              }
              onChange(t(key));
              setTouched(true);
            }}
          >
            {t(key)}
          </Button>
        ))}
      </div>
    </div>
  );
}
