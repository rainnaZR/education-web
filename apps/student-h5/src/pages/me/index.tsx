import { useQueryClient } from '@tanstack/react-query';
import { Button, Dialog } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { SectionCard } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';

export default function MePage() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const displayName = user?.name ?? '同学';
  const initial = displayName.slice(0, 1);

  const handleLogout = async () => {
    const confirmed = await Dialog.confirm({
      content: '确认退出登录吗？',
      confirmText: '退出',
      cancelText: '取消',
    });
    if (!confirmed) return;
    clearAuth();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-3">
      <div className="px-1 pb-1">
        <h1 className="m-0 text-xl font-semibold text-slate-800">我的</h1>
      </div>

      <SectionCard>
        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img src={user.avatar} alt="头像" className="h-14 w-14 rounded-full object-cover" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-xl font-semibold text-primary">
              {initial}
            </span>
          )}
          <div className="min-w-0">
            <p className="m-0 text-base font-semibold text-slate-800">{displayName}</p>
            <p className="mt-1 mb-0 text-xs text-slate-500">学生</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="账号信息">
        <dl className="m-0 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">姓名</dt>
            <dd className="m-0 text-slate-800">{displayName}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">角色</dt>
            <dd className="m-0 text-slate-800">学生</dd>
          </div>
          {user?.id !== undefined && (
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">用户编号</dt>
              <dd className="m-0 text-slate-800">#{user.id}</dd>
            </div>
          )}
        </dl>
      </SectionCard>

      <SectionCard title="学习与学情">
        <p className="m-0 text-sm text-slate-500">
          学情统计、英语单词掌握度与学习记录将在后续版本上线。
        </p>
      </SectionCard>

      <Button block color="danger" fill="outline" size="large" onClick={() => void handleLogout()}>
        退出登录
      </Button>
    </div>
  );
}
