import type { GridQuery } from '@shahyar/data-grid';
import type { CSSProperties } from 'react';

export const staticGrid = (total: number): GridQuery => ({
  page: 1,
  pageSize: Math.max(total, 1),
});

const HEADER_PX = 40;
const ROW_PX = 38;
const CHROME_PX = 8;

/** Overrides Platform DataGrid `h-[32rem]` for small embedded tables (autoHeight is not a DataGrid prop). */
export function staticGridShellStyle(rowCount: number): CSSProperties {
  const rows = Math.max(rowCount, 1);
  const heightPx = String(HEADER_PX + rows * ROW_PX + CHROME_PX);
  return { ['--sp-grid-h']: `${heightPx}px` } as CSSProperties;
}

export const staticGridShellClass = 'sp-static-grid';
