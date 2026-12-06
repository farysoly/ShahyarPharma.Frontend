import { SelectField } from '@shahyar/form-fields';
import { useTranslation } from 'react-i18next';

const ALL = '__all__';

export function ActiveFilter({
  id,
  value,
  onChange,
}: {
  readonly id: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="w-40 shrink-0">
      <SelectField
        id={id}
        label={t('list.active')}
        options={[
          { value: ALL, label: t('list.all') },
          { value: 'true', label: t('app.active') },
          { value: 'false', label: t('app.inactive') },
        ]}
        value={value === '' ? ALL : value}
        onChange={(next) => {
          onChange(next === ALL ? '' : next);
        }}
      />
    </div>
  );
}
