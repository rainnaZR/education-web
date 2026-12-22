import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import NotFoundPage from '@/pages/error/NotFound';

interface EnglishOnlyGateProps {
  children: ReactNode;
}

/**
 * 英语专项守卫：仅 /subjects/english/... 路由允许渲染记忆卡与听音写词页面，其余学科直接 404。
 */
export function EnglishOnlyGate({ children }: EnglishOnlyGateProps) {
  const { subject } = useParams();

  if (subject !== 'english') {
    return <NotFoundPage />;
  }

  return <>{children}</>;
}
