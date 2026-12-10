import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import type { CodeLabelKind } from './codeLabelKinds';

const TO_MARKER = '_TO_';

/** Central Persian label for a seed/workflow code. Missing keys fall back to the code (or the composed transition label). */
export function useCodeLabel(): {
  readonly label: (kind: CodeLabelKind, code: string) => string;
} {
  const { t } = useTranslation();
  const label = (kind: CodeLabelKind, code: string) => {
    const trimmed = code.trim();
    if (trimmed === '') return '';
    const fallback = fallbackLabel(kind, trimmed, t);
    return t(`${kind}.${trimmed}`, { defaultValue: fallback });
  };
  return { label };
}

function fallbackLabel(kind: CodeLabelKind, code: string, translate: TFunction): string {
  if (kind !== 'transition') return code;
  const at = code.lastIndexOf(TO_MARKER);
  if (at <= 0 || at + TO_MARKER.length >= code.length) return code;
  const dest = code.slice(at + TO_MARKER.length);
  const destLabel = translate(`status.${dest}`, { defaultValue: dest });
  return translate('labels.transitionTo', { status: destLabel });
}
