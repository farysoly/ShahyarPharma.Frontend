import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StatusCodeMultiSelect } from '../../../shared/pickers';
import { useCreateLookupItem, useUpdateLookupItem, type LookupEntryView } from '../api';

function attributesOf(typeCode: string, dueDays: string, allowed: string): Record<string, string> | null {
  const attrs: Record<string, string> = {};
  if (typeCode === 'deviationClasses' && dueDays.trim() !== '') attrs['dueDays'] = dueDays.trim();
  if (typeCode === 'zones' && allowed.trim() !== '') attrs['allowed'] = allowed.trim();
  return Object.keys(attrs).length === 0 ? null : attrs;
}

export function LookupItemFormDialog({
  open,
  onOpenChange,
  typeCode,
  item,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly typeCode: string;
  readonly item: LookupEntryView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateLookupItem();
  const update = useUpdateLookupItem();
  const mutation = item === null ? create : update;
  const [code, setCode] = useState(item?.code ?? '');
  const [labelFa, setLabelFa] = useState(item?.labels.fa ?? '');
  const [labelEn, setLabelEn] = useState(item?.labels.en ?? '');
  const [sortOrder, setSortOrder] = useState(String(item?.sortOrder ?? 0));
  const [dueDays, setDueDays] = useState(item?.attributes['dueDays'] ?? '');
  const [allowed, setAllowed] = useState(item?.attributes['allowed'] ?? '');
  const [changeReason, setChangeReason] = useState('');
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setCode(item?.code ?? '');
          setLabelFa(item?.labels.fa ?? '');
          setLabelEn(item?.labels.en ?? '');
          setSortOrder(String(item?.sortOrder ?? 0));
          setDueDays(item?.attributes['dueDays'] ?? '');
          setAllowed(item?.attributes['allowed'] ?? '');
          setChangeReason('');
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        title={item === null ? t('ref.lookups.create') : t('ref.lookups.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const attributes = attributesOf(typeCode, dueDays, allowed);
            const order = parseIntegerText(sortOrder.trim());
            if (order === null) return;
            const close = () => {
              onOpenChange(false);
            };
            if (item === null) {
              create.mutate(
                {
                  typeCode,
                  body: {
                    code: code.trim(),
                    labelFa: labelFa.trim(),
                    labelEn: labelEn.trim() === '' ? null : labelEn.trim(),
                    sortOrder: order,
                    attributes,
                  },
                },
                { onSuccess: close },
              );
              return;
            }
            if (item.id === null || item.rowVersion === null) return;
            update.mutate(
              {
                id: item.id,
                rowVersion: item.rowVersion,
                body: {
                  labelFa: labelFa.trim(),
                  labelEn: labelEn.trim() === '' ? null : labelEn.trim(),
                  sortOrder: order,
                  attributes,
                  changeReason: changeReason.trim(),
                },
              },
              { onSuccess: close },
            );
          }}
        >
          <FormField id="ref-lu-code" label={t('ref.lookups.code')} required>
            <Input
              id="ref-lu-code"
              dir="ltr"
              className="font-mono"
              disabled={item !== null}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
              }}
            />
          </FormField>
          <FormField id="ref-lu-fa" label={t('ref.lookups.labelFa')} required>
            <Input
              id="ref-lu-fa"
              value={labelFa}
              onChange={(e) => {
                setLabelFa(e.target.value);
              }}
            />
          </FormField>
          <FormField id="ref-lu-en" label={t('ref.lookups.labelEn')}>
            <Input
              id="ref-lu-en"
              dir="ltr"
              value={labelEn}
              onChange={(e) => {
                setLabelEn(e.target.value);
              }}
            />
          </FormField>
          <FormField id="ref-lu-sort" label={t('ref.lookups.sortOrder')}>
            <Input
              id="ref-lu-sort"
              dir="ltr"
              inputMode="numeric"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
              }}
            />
          </FormField>
          {typeCode === 'deviationClasses' && (
            <FormField id="ref-lu-due" label={t('ref.lookups.dueDays')}>
              <Input
                id="ref-lu-due"
                dir="ltr"
                inputMode="numeric"
                value={dueDays}
                onChange={(e) => {
                  setDueDays(e.target.value);
                }}
              />
            </FormField>
          )}
          {typeCode === 'zones' && (
            <StatusCodeMultiSelect
              id="ref-lu-allowed"
              label={t('ref.lookups.allowed')}
              entityType="Inventory.Lot"
              values={
                allowed === ''
                  ? []
                  : allowed
                      .split(',')
                      .map((part) => part.trim())
                      .filter((part) => part !== '')
              }
              onChange={(codes) => {
                setAllowed(codes.join(','));
              }}
            />
          )}
          {item !== null && (
            <ReasonField id="ref-lu-reason" value={changeReason} onChange={setChangeReason} required />
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
