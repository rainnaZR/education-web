import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { CartoonIcon } from '@/components/ui';

export function RouteError() {
  const error = useRouteError();
  const navigate = useNavigate();

  const title = isRouteErrorResponse(error) ? String(error.status) : '页面加载失败';
  const description = isRouteErrorResponse(error)
    ? error.status === 404
      ? '页面不存在'
      : error.statusText || '请稍后重试'
    : error instanceof Error
      ? error.message
      : '请稍后重试';

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#eef6ff] via-white to-[#fff8ef] px-6 text-center">
      <div className="mb-1 flex h-20 w-20 items-center justify-center rounded-[20%] bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] text-primary shadow-card">
        <CartoonIcon name="error" size={48} />
      </div>
      <p className="m-0 text-2xl font-semibold text-slate-800">{title}</p>
      <p className="m-0 text-sm text-slate-500">{description}</p>
      <button
        type="button"
        className="mt-2 rounded-md bg-primary px-5 py-2 text-sm text-white"
        onClick={() => navigate('/', { replace: true })}
      >
        返回首页
      </button>
    </div>
  );
}
