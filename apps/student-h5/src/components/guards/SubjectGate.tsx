import { Outlet, useParams } from 'react-router';
import { resolveSubject } from '@education/common';
import NotFoundPage from '@/pages/error/NotFound';

/**
 * 学科路由守卫：解析 /subjects/:subject 的学科配置，非法 key 直接展示 404；
 * 合法时通过 Outlet context 向子页面提供 SubjectConfig（由 useSubject 读取）。
 */
export function SubjectGate() {
  const { subject: subjectParam } = useParams();
  const subject = resolveSubject(subjectParam);

  if (!subject) {
    return <NotFoundPage />;
  }

  return <Outlet context={subject} />;
}
