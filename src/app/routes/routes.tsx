import { Navigate, type RouteObject } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import { ALL_NAV_ITEMS } from '../navigation';
import { LazyDashboardPage } from './lazyPages';
import { ModulePlaceholderPage } from './ModulePlaceholderPage';
import { NotFoundPage } from './NotFoundPage';
import { RouteErrorPage } from './RouteErrorPage';


const placeholderRoutes: RouteObject[] = ALL_NAV_ITEMS.filter((item) => item.availability === 'planned').map((item) => ({
  path: item.path,
  element: <ModulePlaceholderPage item={item} />,
}));

/**
 * Application route table.
 *
 * NOTE: `/` redirects to `/dashboard` because this is an unauthenticated
 * development shell. This is NOT a production authentication decision —
 * route guards and a sign-in entry point arrive with the identity module.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <LazyDashboardPage /> },
      ...placeholderRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
