import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export const BATCH_FILE_TABS = [
  'process',
  'readings',
  'waste',
  'packaging',
  'yield',
  'hold',
  'bulkQc',
  'finalQc',
] as const;

export type BatchFileTab = (typeof BATCH_FILE_TABS)[number];

export function BatchFileTabs({
  value,
  onChange,
}: {
  readonly value: BatchFileTab;
  readonly onChange: (tab: BatchFileTab) => void;
}) {
  const { t } = useTranslation();
  const tabs: { readonly id: BatchFileTab; readonly label: string }[] = [
    { id: 'process', label: t('production.file.tabSteps') },
    { id: 'readings', label: t('production.file.tabReadings') },
    { id: 'waste', label: t('production.file.tabWaste') },
    { id: 'packaging', label: t('production.file.tabPackaging') },
    { id: 'yield', label: t('production.file.tabYield') },
    { id: 'hold', label: t('production.file.tabHolds') },
    { id: 'bulkQc', label: t('production.file.tabBulkQc') },
    { id: 'finalQc', label: t('production.file.tabFinalQc') },
  ];
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          variant={value === tab.id ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            onChange(tab.id);
          }}
        >
          {tab.label}
        </Button>
      ))}
    </div>
  );
}
