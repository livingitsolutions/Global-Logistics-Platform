import { lazy } from 'react';

// Feature pages are code-split so the shell and placeholder routes stay lightweight.
export const LazyDashboardPage = lazy(async () => {
  const module = await import('@/modules/dashboard/DashboardPage');
  return { default: module.DashboardPage };
});
