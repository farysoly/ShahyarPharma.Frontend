export const CODE_LABEL_KINDS = [
  'status',
  'transition',
  'itemType',
  'unit',
  'signMeaning',
  'planningParam',
  'lookup',
  'statusSet',
  'entityType',
  'zone',
  'storage',
  'packaging',
  'productCategory',
  'checklist',
  'refKind',
  'series',
  'lookupType',
  'stockTx',
  'qcDecision',
] as const;

export type CodeLabelKind = (typeof CODE_LABEL_KINDS)[number];
