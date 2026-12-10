/** Persian group title; unknown groups keep the catalog key. */
export function permissionGroupLabel(group: string, t: (k: string) => string): string {
  const key = `identity.permGroup.${group}`;
  const label = t(key);
  return label === key ? group : label;
}
