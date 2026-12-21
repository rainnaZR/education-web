import { lazy, Suspense, type ReactNode } from 'react';
import { normalizeBasePath } from '@education/common';
import { createBrowserRouter } from 'react-router';
import { AuthGuard } from '@/components/AuthGuard';
import { PageLoading } from '@/components/PageLoading';
import { RouteError } from '@/components/RouteError';
import { AdminLayout } from '@/layouts/AdminLayout';

const LoginPage = lazy(() => import('@/pages/login'));
const HomePage = lazy(() => import('@/pages/home'));
const UnitManagePage = lazy(() => import('@/pages/content/units'));
const VocabularyManagePage = lazy(() => import('@/pages/content/vocabularies'));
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
          element: <AdminLayout />,
          children: [
            { index: true, element: withSuspense(<HomePage />) },
            { path: 'content/units', element: withSuspense(<UnitManagePage />) },
            { path: 'content/vocabularies', element: withSuspense(<VocabularyManagePage />) },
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
