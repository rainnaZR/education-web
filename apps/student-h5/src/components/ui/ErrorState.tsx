import { Button } from 'antd-mobile';
import { CartoonIcon } from './CartoonIcon';

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

/**
 * 请求失败统一提示，提供重试按钮。
 */
export function ErrorState({ message = '加载失败，请稍后重试', onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card bg-white px-6 py-10 text-center shadow-card">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-badge bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] text-[#1677ff]">
        <CartoonIcon name="error" size={30} />
      </div>
      <p className="m-0 text-base font-medium text-slate-700">{message}</p>
      <Button className="mt-4" color="primary" fill="outline" size="small" onClick={onRetry}>
        重试
      </Button>
    </div>
  );
}
