import { Button } from '@shahyar/ui';
import type { ReactNode } from 'react';

/** Primary filled create action for list page headers (+ icon). */
export function CreateButton({
  children,
  onClick,
  disabled,
}: {
  readonly children: ReactNode;
  readonly onClick: () => void;
  readonly disabled?: boolean;
}) {
  return (
    <Button type="button" className="sp-btn-primary gap-1.5" disabled={disabled} onClick={onClick}>
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      {children}
    </Button>
  );
}
