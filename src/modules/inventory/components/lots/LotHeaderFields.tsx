import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { LotDetailView } from '../../api';

function Row({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function LotHeaderFields({ lot }: { readonly lot: LotDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('inventory.lots.number')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </Row>
      <Row label={t('inventory.lots.item')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.itemId)}
        </span>
      </Row>
      <Row label={t('inventory.lots.supplierLotNo')}>
        <span dir="ltr" className="font-mono">
          {lot.supplierLotNo ?? dash}
        </span>
      </Row>
      <Row label={t('inventory.lots.status')}>
        <span dir="ltr" className="font-mono">
          {lot.statusCode}
        </span>
      </Row>
      <Row label={t('inventory.lots.qtyOnHand')}>{formatDecimal(lot.qtyOnHand)}</Row>
      <Row label={t('inventory.lots.unit')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.unitId)}
        </span>
      </Row>
      <Row label={t('inventory.lot.mfgDate')}>{formatJalaliDate(lot.mfgDate)}</Row>
      <Row label={t('inventory.lots.expiryDate')}>{formatJalaliDate(lot.expiryDate)}</Row>
      <Row label={t('inventory.lots.retestDate')}>{formatJalaliDate(lot.retestDate)}</Row>
      <Row label={t('inventory.lots.assay')}>{lot.assay === null ? dash : formatDecimal(lot.assay)}</Row>
      <Row label={t('inventory.lot.grnLine')}>
        <span dir="ltr" className="font-mono">
          {lot.grnLineId === null ? dash : formatInteger(lot.grnLineId)}
        </span>
      </Row>
    </dl>
  );
}
