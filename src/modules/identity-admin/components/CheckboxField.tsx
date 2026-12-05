import { Input } from '@shahyar/ui';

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
        className={`flex items-start gap-2 text-sm ${disabled === true ? 'opacity-50' : 'cursor-pointer'}`}
      >
        <Input
          id={id}
          type="checkbox"
          className="mt-0.5 size-4 shrink-0"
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
