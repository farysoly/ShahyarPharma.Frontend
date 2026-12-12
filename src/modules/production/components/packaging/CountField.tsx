import { FormField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

export function CountField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  description,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error: string | undefined;
  readonly hint?: string | undefined;
  readonly description?: string | undefined;
}) {
  const field = (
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
  if (description === undefined) return field;
  return (
    <div className="grid gap-1.5">
      {field}
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
