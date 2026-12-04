import { Input } from '@shahyar/ui';

/** Checkbox control for master-data forms (platform has no Checkbox in form-fields yet). */
export function CheckboxField({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (value: boolean) => void;
  readonly disabled?: boolean;
}) {
  return (
    <div className="py-0.5">
      <label
        htmlFor={id}
        className={`flex items-center gap-2 text-sm ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
      >
        <Input
          id={id}
          type="checkbox"
          className="size-4"
          checked={checked}
          disabled={disabled ?? false}
          onChange={(e) => {
            onChange(e.target.checked);
          }}
        />
        <span>{label}</span>
      </label>
    </div>
  );
}
