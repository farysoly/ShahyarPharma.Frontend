import type { GridQuery } from '@shahyar/data-grid';

export const staticGrid = (total: number): GridQuery => ({
  page: 1,
  pageSize: Math.max(total, 1),
});
