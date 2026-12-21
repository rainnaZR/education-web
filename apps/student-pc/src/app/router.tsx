import { lazy, Suspense, type ReactNode } from 'react';
import { normalizeBasePath } from '@education/common';
import { createBrowserRouter } from 'react-router';
import { AuthGuard } from '@/components/AuthGuard';
import { PageLoading } from '@/components/PageLoading';
import { RouteError } from '@/components/RouteError';
import { StudentLayout } from '@/layouts/StudentLayout';

const LoginPage = lazy(() => import('@/pages/login'));
const HomePage = lazy(() => import('@/pages/home'));
const UnitListPage = lazy(() => import('@/pages/units'));
const UnitDetailPage = lazy(() => import('@/pages/units/detail'));
const VocabularyCardsPage = lazy(() => import('@/pages/units/cards'));
const DictationPage = lazy(() => import('@/pages/units/dictation'));
const ForbiddenPage = lazy(() => import('@/pages/error/Forbidden'));
const NotFoundPage = lazy(() => import('@/pages/error/NotFound'));

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageLoading />}>{node}</Suspense>;
}

const routerBase = normalizeBasePath(
  import.meta.env.VITE_ROUTER_BASE || import.meta.env.VITE_PUBLIC_PATH || '/',
);

export const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: withSuspense(<LoginPage />),
      errorElement: <RouteError />,
    },
    {
      element: <AuthGuard />,
      errorElement: <RouteError />,
      children: [
        {
          path: '/',
          element: <StudentLayout />,
          children: [
            { index: true, element: withSuspense(<HomePage />) },
            { path: 'units', element: withSuspense(<UnitListPage />) },
            { path: 'units/:unitId', element: withSuspense(<UnitDetailPage />) },
            { path: 'units/:unitId/cards', element: withSuspense(<VocabularyCardsPage />) },
            { path: 'units/:unitId/dictation', element: withSuspense(<DictationPage />) },
          ],
        },
        {
          path: '/403',
          element: withSuspense(<ForbiddenPage />),
        },
      ],
    },
    {
      path: '*',
      element: withSuspense(<NotFoundPage />),
    },
  ],
  { basename: routerBase === '/' ? undefined : routerBase },
);
