import type { SignaturePayload } from '@shahyar/gmp';

import type { StatusSetDetailView } from '../api';
import { configurationSignatureMeaning } from '../configurationSignature';
import { ConfigurationSignatureDialog } from './ConfigurationSignatureDialog';

export function SetConfigurationSignatureDialog({
  set,
  open,
  onOpenChange,
  onSigned,
}: {
  readonly set: StatusSetDetailView;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSigned: (payload: SignaturePayload) => void;
}) {
  const meaningCode = configurationSignatureMeaning(set);
  const integrity = set.integrity;

  if (integrity === undefined || integrity === null || meaningCode === undefined) {
    return null;
  }

  return (
    <ConfigurationSignatureDialog
      open={open}
      onOpenChange={onOpenChange}
      integrity={integrity}
      meaningCode={meaningCode}
      onSigned={onSigned}
    />
  );
}
