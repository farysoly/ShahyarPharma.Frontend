import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { usePrintIssueNote } from '../../api';
import { INVENTORY_PERMISSIONS } from '../../permissions';

export function IssueNotePrintButton({ issueNoteId }: { readonly issueNoteId: number }) {
  const { t } = useTranslation();
  const print = usePrintIssueNote();
  return (
    <div className="grid gap-2">
      {print.isError && <Alert variant="destructive">{problemMessage(print.error)}</Alert>}
      <Can permission={INVENTORY_PERMISSIONS.requestView}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={print.isPending}
          onClick={() => {
            print.mutate(issueNoteId);
          }}
        >
          {t('inventory.issue.print')}
        </Button>
      </Can>
    </div>
  );
}
