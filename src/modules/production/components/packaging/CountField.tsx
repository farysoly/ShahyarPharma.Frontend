import { FormField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

export function CountField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error: string | undefined;
  readonly hint?: string | undefined;
}) {
  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <Input
        id={id}
        inputMode="numeric"
        dir="ltr"
        className="text-end"
        aria-invalid={error !== undefined}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
      />
    </FormField>
  );
}
