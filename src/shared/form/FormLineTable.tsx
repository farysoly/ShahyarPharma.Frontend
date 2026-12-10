import { Button } from '@shahyar/ui';
import type { ReactNode } from 'react';

import { FormSection } from './FormSection';

export function FormLineTable({
  title,
  addLabel,
  onAdd,
  children,
}: {
  readonly title: string;
  readonly addLabel: string;
  readonly onAdd: () => void;
  readonly children: ReactNode;
}) {
  return (
    <FormSection title={title}>
      <div className="grid gap-4">{children}</div>
      <div>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>
    </FormSection>
  );
}
