import type { CodeLabelKind } from '../../shared/labels';

/** Entity types that have a seeded status set (`db/base-data/0002` and later module workflow seeds). */
const STATUS_SET_ENTITY_TYPES: readonly string[] = [
  'FinishedGoods.DeliveryNote',
  'FinishedGoods.ExitRequest',
  'FinishedGoods.Lot',
  'Inventory.Lot',
  'Inventory.MaterialRequest',
  'Ipqc.Decision',
  'MasterData.ApprovedSource',
  'MasterData.Bom',
  'MasterData.Spec',
  'Mrp.MrpRun',
  'Planning.MpsVersion',
  'Planning.PlannedBatch',
  'Purchasing.PurchaseOrder',
  'Purchasing.PurchaseRequisition',
  'QualityAssurance.Deviation',
  'QualityControl.Oos',
  'Receiving.GoodsReceipt',
];

/** Options for status-set entity type: seeded codes, Persian text from useCodeLabel. */
export function entityTypeSelectOptions(
  label: (kind: CodeLabelKind, code: string) => string,
): readonly { readonly value: string; readonly label: string }[] {
  return STATUS_SET_ENTITY_TYPES.map((code) => ({
    value: code,
    label: label('entityType', code),
  })).sort((a, b) => a.label.localeCompare(b.label, 'fa'));
}
