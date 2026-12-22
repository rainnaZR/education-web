import { Button, SafeArea } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { CartoonIcon } from '@/components/ui';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[100dvh] flex-col bg-gradient-to-b from-[#eef6ff] via-white to-[#fff8ef]">
      <SafeArea position="top" />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pb-16 text-center">
        <div className="mb-1 flex h-20 w-20 items-center justify-center rounded-[20%] bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] text-primary shadow-card">
          <CartoonIcon name="forbidden" size={48} />
        </div>
        <p className="m-0 text-4xl font-bold tracking-tight text-slate-400">403</p>
        <p className="m-0 text-sm text-slate-500">抱歉，你没有权限访问该页面</p>
        <Button
          className="mt-2"
          color="primary"
          style={{ minHeight: 44 }}
          onClick={() => navigate('/', { replace: true })}
        >
          返回首页
        </Button>
      </div>
      <SafeArea position="bottom" />
    </div>
  );
}
