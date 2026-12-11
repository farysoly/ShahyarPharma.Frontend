export function Skeleton({ className }: { readonly className?: string }) {
  return (
    <span
      aria-hidden
      className={
        className === undefined
          ? 'inline-block h-4 w-28 animate-pulse rounded bg-muted-foreground/20'
          : `inline-block animate-pulse rounded bg-muted-foreground/20 ${className}`
      }
    />
  );
}
