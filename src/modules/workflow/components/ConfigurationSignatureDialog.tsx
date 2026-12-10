import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';

import { useCodeLabel } from '../../../shared/labels';
import type { IntegrityView } from '../api';

export function ConfigurationSignatureDialog({
  open,
  onOpenChange,
  integrity,
  meaningCode,
  onSigned,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly integrity: IntegrityView;
  readonly meaningCode: string;
  readonly onSigned: (payload: SignaturePayload) => void | Promise<void>;
}) {
  const { label } = useCodeLabel();
  return (
    <SignatureDialog
      open={open}
      onOpenChange={onOpenChange}
      meaningCode={meaningCode}
      meaningTitle={label('signMeaning', meaningCode)}
      integrity={integrity}
      onSign={async (payload) => {
        onOpenChange(false);
        await onSigned(payload);
      }}
      onRecordChanged={() => undefined}
    />
  );
}
