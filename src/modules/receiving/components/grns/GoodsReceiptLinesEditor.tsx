import { useFieldArray, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormLineTable } from '../../../../shared/form';
import { GoodsReceiptLineFields } from './GoodsReceiptLineFields';
import { emptyGrnLine, type GoodsReceiptForm } from './goodsReceiptFormSchema';

export function GoodsReceiptLinesEditor({
  control,
  fieldMessage,
}: {
  readonly control: Control<GoodsReceiptForm>;
  readonly fieldMessage: (name: string, label: string, kind?: 'enter' | 'select') => string | undefined;
}) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  return (
    <div className="min-w-0 overflow-x-hidden">
      <FormLineTable
        title={t('receiving.grn.lines')}
        addLabel={t('receiving.grn.addLine')}
        onAdd={() => {
          append(emptyGrnLine());
        }}
      >
        {fields.map((row, index) => (
          <GoodsReceiptLineFields
            key={row.id}
            control={control}
            index={index}
            fieldMessage={fieldMessage}
            canRemove={fields.length > 1}
            onRemove={() => {
              remove(index);
            }}
          />
        ))}
      </FormLineTable>
    </div>
  );
}
