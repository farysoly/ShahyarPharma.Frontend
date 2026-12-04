import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Badge, Button, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCalculateMps, useMps } from '../api';
import { EditMpsLinesDialog } from '../components/mps/EditMpsLinesDialog';
import { MpsMatrix } from '../components/mps/MpsMatrix';
import { MpsPlannedBatchesSection } from '../components/mps/MpsPlannedBatchesSection';
import { MpsStatusActions } from '../components/mps/MpsStatusActions';
import { monthLabel } from '../monthLabel';
import { PLANNING_PERMISSIONS } from '../permissions';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = (source as Record<string, unknown>)[key];
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function MpsDetailPage() {
  const { t } = useTranslation();
  const mpsId = integerFromUnknown(useParams({ strict: false }), 'mpsId');
  const detail = useMps(mpsId);
  const calculate = useCalculateMps();
  const [editing, setEditing] = useState(false);
  if (mpsId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  const readOnly = data?.isReadOnly ?? false;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <Link to="/planning/mps">{t('planning.backToList')}</Link>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {calculate.isError && <Alert variant="destructive">{problemMessage(calculate.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">
                <span dir="ltr" className="font-mono">
                  {data.number}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge isActive={!data.isReadOnly} label={data.statusName ?? data.statusCode} />
                {data.isReadOnly && <Badge variant="outline">{t('planning.readOnly')}</Badge>}
                <ProvenanceToggle />
              </div>
            </div>
            <dl className="grid gap-1 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">{t('planning.periodFrom')}</dt>
                <dd>{monthLabel(t, data.periodFromYear, data.periodFromMonth)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t('planning.horizon')}</dt>
                <dd dir="ltr" className="font-mono">
                  {formatInteger(data.horizonMonths)}
                </dd>
              </div>
              {data.notes !== null && data.notes !== '' && (
                <div>
                  <dt className="text-muted-foreground">{t('planning.notes')}</dt>
                  <dd>{data.notes}</dd>
                </div>
              )}
            </dl>
            <div className="flex flex-wrap gap-2">
              <Can permission={PLANNING_PERMISSIONS.mpsManage}>
                <Button
                  disabled={readOnly || calculate.isPending}
                  onClick={() => {
                    calculate.mutate({ id: data.id, rowVersion: data.rowVersion });
                  }}
                >
                  {t('planning.calculate')}
                </Button>
              </Can>
              <Can permission={PLANNING_PERMISSIONS.mpsManage}>
                <Button
                  variant="outline"
                  disabled={readOnly}
                  onClick={() => {
                    setEditing(true);
                  }}
                >
                  {t('planning.editLines')}
                </Button>
              </Can>
            </div>
            <MpsStatusActions
              mps={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <MpsMatrix mps={data} />
            <MpsPlannedBatchesSection mpsId={data.id} />
            <EditMpsLinesDialog open={editing} onOpenChange={setEditing} mps={data} />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
