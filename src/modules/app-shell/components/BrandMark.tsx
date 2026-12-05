/** Official Shahyar mark from shahyarco.com (S-ribbon). Bundled locally, no CDN. */
export function BrandMark({ size = 42, glow = false }: { readonly size?: number; readonly glow?: boolean }) {
  const height = Math.round((size * 260) / 288);
  return (
    <img
      src="/brand/shahyar-logo.svg"
      alt=""
      width={size}
      height={height}
      className="shrink-0"
      style={glow ? { filter: 'drop-shadow(0 0 10px rgb(192 132 252 / 0.6))' } : undefined}
    />
  );
}
