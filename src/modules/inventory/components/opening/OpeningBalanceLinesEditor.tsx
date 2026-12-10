import { Button } from '@shahyar/ui';
import { useFieldArray, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { OpeningBalanceLineFields } from './OpeningBalanceLineFields';
import { emptyOpeningLine, type OpeningForm } from './openingFormSchema';

export function OpeningBalanceLinesEditor({
  control,
  fieldMessage,
  statusOptions,
}: {
  readonly control: Control<OpeningForm>;
  readonly fieldMessage: (name: string, label: string, kind?: 'enter' | 'select') => string | undefined;
  readonly statusOptions: readonly { value: string; label: string }[];
}) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('inventory.opening.lines')}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            append(emptyOpeningLine());
          }}
        >
          {t('inventory.opening.addLine')}
        </Button>
      </div>
      {fields.map((row, index) => (
        <OpeningBalanceLineFields
          key={row.id}
          control={control}
          index={index}
          fieldMessage={fieldMessage}
          canRemove={fields.length > 1}
          statusOptions={statusOptions}
          onRemove={() => {
            remove(index);
          }}
        />
      ))}
    </section>
  );
}
