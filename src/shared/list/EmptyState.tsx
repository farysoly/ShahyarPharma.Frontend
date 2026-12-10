import { Button } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';

import { CreateButton } from '../ui';
import { FilledIcon, type PageIconName } from './FilledIcon';

export function EmptyState({
  icon,
  title,
  text,
  cta,
  onCta,
  ctaTo,
  compact = false,
}: {
  readonly icon: PageIconName;
  readonly title?: string;
  readonly text: string;
  readonly cta?: string;
  readonly onCta?: () => void;
  readonly ctaTo?: string;
  readonly compact?: boolean;
}) {
  const action =
    cta === undefined ? null : onCta !== undefined ? (
      compact ? (
        <Button size="sm" onClick={onCta}>
          {cta}
        </Button>
      ) : (
        <CreateButton onClick={onCta}>{cta}</CreateButton>
      )
    ) : ctaTo !== undefined ? (
      <Button asChild className={compact ? undefined : 'sp-btn-primary'} size={compact ? 'sm' : 'default'}>
        <Link to={ctaTo}>{cta}</Link>
      </Button>
    ) : null;

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary-50 text-primary-500">
          <FilledIcon name={icon} size={16} />
        </span>
        <p className="text-sm text-muted-foreground">{text}</p>
        {action}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-500">
        <FilledIcon name={icon} size={24} />
      </span>
      {title !== undefined ? <h2 className="text-base font-semibold">{title}</h2> : null}
      <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      {action}
    </div>
  );
}
