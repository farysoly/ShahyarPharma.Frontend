import { ChangeReasonField } from '../form';

/** Shows the GMP reason field only when a typed reason is required. */
export function AuditReasonField({
  visible,
  id,
  value,
  onChange,
  error,
  required = true,
}: {
  readonly visible: boolean;
  readonly id: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error?: string | undefined;
  readonly required?: boolean;
}) {
  if (!visible) return null;
  return <ChangeReasonField id={id} value={value} onChange={onChange} error={error} required={required} />;
}
