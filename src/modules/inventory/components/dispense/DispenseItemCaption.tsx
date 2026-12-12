export function DispenseItemCaption({ name, code }: { readonly name: string; readonly code: string | null }) {
  return (
    <span className="grid gap-0.5">
      <span>{name}</span>
      {code === null || code === '' ? null : (
        <span dir="ltr" className="text-xs font-mono text-muted-foreground">
          {code}
        </span>
      )}
    </span>
  );
}
