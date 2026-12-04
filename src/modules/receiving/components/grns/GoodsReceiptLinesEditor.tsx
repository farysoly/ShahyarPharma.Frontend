import { Button } from '@shahyar/ui';
import { useFieldArray, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { GoodsReceiptLineFields } from './GoodsReceiptLineFields';
import { emptyGrnLine, type GoodsReceiptForm } from './goodsReceiptFormSchema';

export function GoodsReceiptLinesEditor({
  control,
  fieldMessage,
}: {
  readonly control: Control<GoodsReceiptForm>;
  readonly fieldMessage: (name: string) => string | undefined;
}) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('receiving.grn.lines')}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            append(emptyGrnLine());
          }}
        >
          {t('receiving.grn.addLine')}
        </Button>
      </div>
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
    </section>
  );
}
