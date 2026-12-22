import { Button } from 'antd-mobile';
import { CartoonIcon } from './CartoonIcon';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

/**
 * 空数据/未开放统一占位：图标 + 标题 + 说明 + 可选操作按钮。
 */
export function EmptyState({ title, description, actionText, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card bg-white px-6 py-10 text-center shadow-card">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-badge bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] text-[#1677ff]">
        <CartoonIcon name="empty" size={30} />
      </div>
      <p className="m-0 text-base font-medium text-slate-700">{title}</p>
      {description && <p className="mt-2 mb-0 max-w-xs text-sm text-slate-500">{description}</p>}
      {actionText && onAction && (
        <Button className="mt-5" color="primary" fill="outline" size="small" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
