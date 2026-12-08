import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { SYSTEM_AUDIT_REASON } from '../../../../shared/form';
import { useImportSalesHistory } from '../../api';
import { countCsvDataRows } from '../../salesHistoryCsv';

export function SalesHistoryPasteDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <PasteInner onOpenChange={onOpenChange} /> : null}
    </Dialog>
  );
}

function PasteInner({ onOpenChange }: { readonly onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const importHistory = useImportSalesHistory();
  const [csvText, setCsvText] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const rows = useMemo(() => countCsvDataRows(csvText), [csvText]);
  const submit = () => {
    if (csvText.trim() === '') return;
    importHistory.mutate(
      {
        csvText,
        changeReason: changeReason.trim() === '' ? SYSTEM_AUDIT_REASON : changeReason.trim(),
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent title={t('planning.pasteExcel')} closeLabel={t('app.close')}>
      {importHistory.isError ? (
        <Alert variant="destructive">{problemMessage(importHistory.error)}</Alert>
      ) : null}
      {importHistory.isSuccess ? (
        <Alert>
          {t('planning.importResult', { saved: formatInteger(importHistory.data.savedCount) })}
          {importHistory.data.errors.length > 0
            ? ` ${t('planning.importErrors', { count: formatInteger(importHistory.data.errors.length) })}`
            : ''}
        </Alert>
      ) : null}
      <p className="text-sm text-muted-foreground">{t('planning.pasteHint')}</p>
      <form
        className="grid gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <FormField id="pln-sh-paste" label={t('planning.pasteExcel')}>
          <Textarea
            id="pln-sh-paste"
            rows={10}
            value={csvText}
            placeholder={t('planning.pastePlaceholder')}
            onChange={(e) => {
              setCsvText(e.target.value);
            }}
          />
        </FormField>
        <p className="text-xs text-muted-foreground">
          {t('planning.previewRows', { count: formatInteger(rows) })}
        </p>
        <ReasonField
          id="pln-sh-paste-reason"
          label={t('planning.changeReason')}
          value={changeReason}
          onChange={setChangeReason}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('planning.cancel')}
          </Button>
          <Button type="submit" disabled={importHistory.isPending || csvText.trim() === ''}>
            {t('planning.save')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
