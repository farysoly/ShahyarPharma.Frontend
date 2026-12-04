import { Input } from '@shahyar/ui';

/** Boolean field (platform has no Checkbox yet — styled like form-fields controls). */
export function BoolField({
  id,
  label,
  checked,
  onChange,
}: {
  readonly id: string;
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (value: boolean) => void;
}) {
  return (
    <div className="py-0.5">
      <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm">
        <Input
          id={id}
          type="checkbox"
          className="size-4"
          checked={checked}
          onChange={(e) => {
            onChange(e.target.checked);
          }}
        />
        <span>{label}</span>
      </label>
    </div>
  );
}
