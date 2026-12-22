import { lazy, Suspense, type ReactNode } from 'react';
import { normalizeBasePath } from '@education/common';
import { createBrowserRouter } from 'react-router';
import { AuthGuard } from '@/components/guards/AuthGuard';
import { EnglishOnlyGate } from '@/components/guards/EnglishOnlyGate';
import { SubjectGate } from '@/components/guards/SubjectGate';
import { PageLoading } from '@/components/PageLoading';
import { RouteError } from '@/components/RouteError';
import { TabLayout } from '@/layouts/TabLayout';
import NotFoundPage from '@/pages/error/NotFound';

const LoginPage = lazy(() => import('@/pages/login'));
const HomePage = lazy(() => import('@/pages/home'));
const SubjectListPage = lazy(() => import('@/pages/subjects'));
const SubjectHomePage = lazy(() => import('@/pages/subjects/SubjectHome'));
const UnitListPage = lazy(() => import('@/pages/units/UnitList'));
const UnitDetailPage = lazy(() => import('@/pages/units/UnitDetail'));
const CardsPage = lazy(() => import('@/pages/units/cards'));
const DictationPage = lazy(() => import('@/pages/units/dictation'));
const ReviewPage = lazy(() => import('@/pages/review'));
const MePage = lazy(() => import('@/pages/me'));
const ForbiddenPage = lazy(() => import('@/pages/error/Forbidden'));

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
          element: <TabLayout />,
          errorElement: <RouteError />,
          children: [
            { index: true, element: withSuspense(<HomePage />) },
            { path: 'subjects', element: withSuspense(<SubjectListPage />) },
            { path: 'review', element: withSuspense(<ReviewPage />) },
            { path: 'me', element: withSuspense(<MePage />) },
          ],
        },
        {
          path: 'subjects/:subject',
          element: <SubjectGate />,
          errorElement: <RouteError />,
          children: [
            { index: true, element: withSuspense(<SubjectHomePage />) },
            { path: 'units', element: withSuspense(<UnitListPage />) },
            { path: 'units/:unitId', element: withSuspense(<UnitDetailPage />) },
            {
              path: 'units/:unitId/cards',
              element: <EnglishOnlyGate>{withSuspense(<CardsPage />)}</EnglishOnlyGate>,
            },
            {
              path: 'units/:unitId/dictation',
              element: <EnglishOnlyGate>{withSuspense(<DictationPage />)}</EnglishOnlyGate>,
            },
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
      element: <NotFoundPage />,
    },
  ],
  { basename: routerBase === '/' ? undefined : routerBase },
);
