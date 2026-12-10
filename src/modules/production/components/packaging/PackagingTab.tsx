import { problemMessage } from '@shahyar/api';
import { IntegerField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  usePackaging,
  useSavePackaging,
  type PackagingPrintedItemInput,
  type PackagingView,
} from '../../api';
import { ChangeReasonField } from '../../../../shared/form';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../../formText';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { PrintedItemsEditor } from './PrintedItemsEditor';

export function PackagingTab({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const pack = usePackaging(batchId);
  if (pack.isPending) return <Spinner label={t('app.loading')} />;
  if (pack.isError) return <Alert variant="destructive">{problemMessage(pack.error)}</Alert>;
  const data = pack.data;
  return <PackagingTabInner key={data.rowVersion} batchId={batchId} data={data} />;
}

function PackagingTabInner({ batchId, data }: { readonly batchId: number; readonly data: PackagingView }) {
  const { t } = useTranslation();
  const save = useSavePackaging();
  const [packLevelCode, setPackLevelCode] = useState(data.packLevelCode ?? '');
  const [primaryCount, setPrimaryCount] = useState(formatInteger(data.primaryCount));
  const [cartonCount, setCartonCount] = useState(formatInteger(data.cartonCount));
  const [masterCount, setMasterCount] = useState(formatInteger(data.masterCount));
  const [looseUnits, setLooseUnits] = useState(formatInteger(data.looseUnits));
  const [printedItems, setPrintedItems] = useState<PackagingPrintedItemInput[]>(
    data.printedItems.map((row) => ({
      itemId: row.itemId,
      consumedQty: row.consumedQty,
      wasteQty: row.wasteQty,
      returnedQty: row.returnedQty,
      unitId: row.unitId,
      issuedQty: row.issuedQty,
    })),
  );
  const [changeReason, setChangeReason] = useState('');
  const primary = parseIntegerText(primaryCount);
  const carton = parseIntegerText(cartonCount);
  const master = parseIntegerText(masterCount);
  const loose = parseIntegerText(looseUnits);
  const canSave =
    primary !== null &&
    carton !== null &&
    master !== null &&
    loose !== null &&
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
      <IntegerField
        id="prd-pk-pri"
        label={t('production.packaging.primary')}
        value={primaryCount}
        onChange={setPrimaryCount}
      />
      <IntegerField
        id="prd-pk-cart"
        label={t('production.packaging.carton')}
        value={cartonCount}
        onChange={setCartonCount}
      />
      <IntegerField
        id="prd-pk-mst"
        label={t('production.packaging.master')}
        value={masterCount}
        onChange={setMasterCount}
      />
      <IntegerField
        id="prd-pk-loose"
        label={t('production.packaging.loose')}
        value={looseUnits}
        onChange={setLooseUnits}
      />
      <PrintedItemsEditor
        items={data.printedItems.map((row, i) => ({
          ...row,
          consumedQty: printedItems[i]?.consumedQty ?? row.consumedQty,
          wasteQty: printedItems[i]?.wasteQty ?? row.wasteQty,
          returnedQty: printedItems[i]?.returnedQty ?? row.returnedQty,
        }))}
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
                printedItems,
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
