import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

/** Same back-to-list control on every detail page (arrow flips in RTL). */
export function BackToListLink({
  to,
  params,
  children,
}: {
  readonly to: string;
  readonly params?: Readonly<Record<string, string>>;
  readonly children: ReactNode;
}) {
  return (
    <Link
      to={to}
      {...(params === undefined ? {} : { params })}
      className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="shrink-0 rtl:rotate-180"
        aria-hidden="true"
      >
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      {children}
    </Link>
  );
}
