import { Button } from 'antd-mobile';
import { useNavigate } from 'react-router';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-white px-6 text-center">
      <p className="m-0 text-4xl font-semibold text-slate-300">403</p>
      <p className="m-0 text-sm text-slate-500">抱歉，你没有权限访问该页面</p>
      <Button color="primary" size="small" onClick={() => navigate('/', { replace: true })}>
        返回首页
      </Button>
    </div>
  );
}
