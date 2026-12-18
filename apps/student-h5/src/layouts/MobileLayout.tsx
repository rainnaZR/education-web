import { SafeArea } from 'antd-mobile';
import { Outlet, useNavigate } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { useAuthStore } from '@/stores/auth';

export function MobileLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const handleLogout = () => {
    clearAuth();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-slate-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <SafeArea position="top" />
        <div className="flex h-11 items-center justify-between px-4">
          <span className="text-base font-medium text-slate-800">学生学习平台</span>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-500">{user?.name ?? '同学'}</span>
            <button
              type="button"
              className="bg-transparent p-0 text-primary"
              onClick={handleLogout}
            >
              退出
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 py-4">
        <Outlet />
      </main>
      <SafeArea position="bottom" />
    </div>
  );
}
