import { Button, SafeArea } from 'antd-mobile';
import { useNavigate } from 'react-router';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <SafeArea position="top" />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="m-0 text-4xl font-semibold text-slate-300">404</p>
        <p className="m-0 text-sm text-slate-500">抱歉，你访问的页面不存在</p>
        <Button color="primary" size="small" onClick={() => navigate('/', { replace: true })}>
          返回首页
        </Button>
      </div>
      <SafeArea position="bottom" />
    </div>
  );
}
