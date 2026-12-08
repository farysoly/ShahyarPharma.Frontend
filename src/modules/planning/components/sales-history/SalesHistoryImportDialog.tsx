import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { SYSTEM_AUDIT_REASON } from '../../../../shared/form';
import { useImportSalesHistory } from '../../api';
import { countCsvDataRows } from '../../salesHistoryCsv';

export function SalesHistoryImportDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <ImportInner onOpenChange={onOpenChange} /> : null}
    </Dialog>
  );
}

function ImportInner({ onOpenChange }: { readonly onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const importHistory = useImportSalesHistory();
  const [csvText, setCsvText] = useState('');
  const [fileName, setFileName] = useState('');
  const [changeReason, setChangeReason] = useState('');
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
    <DialogContent title={t('planning.importFile')} closeLabel={t('app.close')}>
      {importHistory.isError ? (
        <Alert variant="destructive">{problemMessage(importHistory.error)}</Alert>
      ) : null}
      <p className="text-sm text-muted-foreground">{t('planning.importHint')}</p>
      <form
        className="grid gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <FormField id="pln-sh-file" label={t('planning.chooseFile')}>
          <Input
            id="pln-sh-file"
            type="file"
            accept=".csv,.txt,.tsv,text/csv,text/tab-separated-values"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file === undefined) {
                setCsvText('');
                setFileName('');
                return;
              }
              setFileName(file.name);
              void file.text().then(setCsvText);
            }}
          />
        </FormField>
        {fileName !== '' ? (
          <p className="text-xs text-muted-foreground">
            {fileName} — {t('planning.previewRows', { count: formatInteger(countCsvDataRows(csvText)) })}
          </p>
        ) : null}
        <ReasonField
          id="pln-sh-import-reason"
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
