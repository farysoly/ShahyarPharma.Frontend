import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  usePackaging,
  useSavePackaging,
  useYield,
  useYieldPreview,
  type PackagingPrintedItemView,
  type PackagingView,
} from '../../api';
import { ChangeReasonField } from '../../../../shared/form';
import { MAX_COUNT_VALUE, parseCountInteger } from '../../../../shared/qty';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../../formText';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { CountField } from './CountField';
import { countFieldError } from './countFieldError';
import { PackagingYieldPreview } from './PackagingYieldPreview';
import { PrintedItemsEditor } from './PrintedItemsEditor';

export function PackagingTab({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const pack = usePackaging(batchId);
  const yieldQ = useYield(batchId);
  if (pack.isPending) return <Spinner label={t('app.loading')} />;
  if (pack.isError) return <Alert variant="destructive">{problemMessage(pack.error)}</Alert>;
  const data = pack.data;
  const perPrimaryFromProduct = yieldQ.isSuccess ? (yieldQ.data.perPrimary ?? null) : undefined;
  return (
    <PackagingTabInner
      key={data.rowVersion}
      batchId={batchId}
      data={data}
      perPrimaryFromProduct={perPrimaryFromProduct}
    />
  );
}

function PackagingTabInner({
  batchId,
  data,
  perPrimaryFromProduct,
}: {
  readonly batchId: number;
  readonly data: PackagingView;
  readonly perPrimaryFromProduct: number | null | undefined;
}) {
  const { t } = useTranslation();
  const save = useSavePackaging();
  const [packLevelCode, setPackLevelCode] = useState(data.packLevelCode ?? '');
  const [primaryCount, setPrimaryCount] = useState(formatInteger(data.primaryCount));
  const [cartonCount, setCartonCount] = useState(formatInteger(data.cartonCount));
  const [masterCount, setMasterCount] = useState(formatInteger(data.masterCount));
  const [looseUnits, setLooseUnits] = useState(formatInteger(data.looseUnits));
  const [printedItems, setPrintedItems] = useState<PackagingPrintedItemView[]>(data.printedItems);
  const [changeReason, setChangeReason] = useState('');
  const integerOnly = t('production.packaging.integerOnly');
  const countTooLarge = t('production.packaging.countTooLarge');
  const primaryError = countFieldError(primaryCount, integerOnly, countTooLarge);
  const cartonError = countFieldError(cartonCount, integerOnly, countTooLarge);
  const masterError = countFieldError(masterCount, integerOnly, countTooLarge);
  const looseError = countFieldError(looseUnits, integerOnly, countTooLarge);
  const primary = parseCountInteger(primaryCount, MAX_COUNT_VALUE);
  const carton = parseCountInteger(cartonCount, MAX_COUNT_VALUE);
  const master = parseCountInteger(masterCount, MAX_COUNT_VALUE);
  const loose = parseCountInteger(looseUnits, MAX_COUNT_VALUE);
  const preview = useYieldPreview(batchId, {
    primaryCount: primary,
    cartonCount: carton,
    masterCount: master,
    looseUnits: loose,
  });
  const perPrimary = perPrimaryFromProduct !== undefined ? perPrimaryFromProduct : preview.data?.perPrimary;
  const looseHint =
    perPrimary === undefined
      ? undefined
      : perPrimary === null
        ? t('production.packaging.looseHintNoPerPrimary')
        : t('production.packaging.looseHint', {
            n: formatInteger(perPrimary),
            fraction: `${formatInteger(1)}/${formatInteger(perPrimary)}`,
          });
  const canSave =
    primary !== null &&
    carton !== null &&
    master !== null &&
    loose !== null &&
    primaryError === undefined &&
    cartonError === undefined &&
    masterError === undefined &&
    looseError === undefined &&
    changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH;
  return (
    <section className="grid gap-4">
      {save.isError && <Alert variant="destructive">{problemMessage(save.error)}</Alert>}
      <LookupSelect
        id="prd-pk-level"
        label={t('production.packaging.level')}
        typeCode="packLevels"
        value={packLevelCode}
        onChange={setPackLevelCode}
      />
      <CountField
        id="prd-pk-pri"
        label={t('production.packaging.primary')}
        value={primaryCount}
        onChange={setPrimaryCount}
        error={primaryError}
        hint={t('production.packaging.primaryHint')}
      />
      <CountField
        id="prd-pk-cart"
        label={t('production.packaging.carton')}
        value={cartonCount}
        onChange={setCartonCount}
        error={cartonError}
        hint={t('production.packaging.cartonHint')}
      />
      <CountField
        id="prd-pk-mst"
        label={t('production.packaging.master')}
        value={masterCount}
        onChange={setMasterCount}
        error={masterError}
        hint={t('production.packaging.masterCartonHint')}
      />
      <CountField
        id="prd-pk-loose"
        label={t('production.packaging.loose')}
        value={looseUnits}
        onChange={setLooseUnits}
        error={looseError}
        description={looseHint}
      />
      <PackagingYieldPreview data={preview.data} isError={preview.isError} error={preview.error} />
      <PrintedItemsEditor
        items={printedItems}
        hasPrintedMismatch={data.hasPrintedMismatch}
        onChange={setPrintedItems}
      />
      <ChangeReasonField id="prd-pk-reason" value={changeReason} onChange={setChangeReason} />
      <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
        <Button
          className="justify-self-start"
          disabled={save.isPending || !canSave}
          onClick={() => {
            if (primary === null || carton === null || master === null || loose === null) return;
            save.mutate({
              batchId,
              rowVersion: data.rowVersion,
              body: {
                packLevelCode: emptyToNull(packLevelCode),
                primaryCount: primary,
                cartonCount: carton,
                masterCount: master,
                looseUnits: loose,
                printedItems: printedItems.map((row) => ({
                  itemId: row.itemId,
                  consumedQty: row.consumedQty,
                  wasteQty: row.wasteQty,
                  returnedQty: row.returnedQty,
                  unitId: row.unitId,
                  issuedQty: row.issuedQty,
                })),
                changeReason: emptyToNull(changeReason),
              },
            });
          }}
        >
          {t('production.packaging.save')}
        </Button>
      </Can>
    </section>
  );
}
