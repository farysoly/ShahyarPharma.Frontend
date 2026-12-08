import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function WorkflowPanel({
  extras,
  actions,
  timeline,
}: {
  readonly extras?: ReactNode;
  readonly actions?: ReactNode;
  readonly timeline: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <h3 className="text-xs font-semibold text-muted-foreground">{t('workflow.section')}</h3>
      {extras}
      {actions === undefined ? null : <div className="flex flex-wrap gap-2">{actions}</div>}
      <div className="grid gap-2 border-t pt-3">
        <h4 className="text-xs font-semibold text-muted-foreground">{t('workflow.history')}</h4>
        {timeline}
      </div>
    </section>
  );
}
