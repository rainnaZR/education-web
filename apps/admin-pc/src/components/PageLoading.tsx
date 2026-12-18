import { Spin } from 'antd';

export function PageLoading() {
  return (
    <div className="flex min-h-[240px] items-center justify-center">
      <Spin />
    </div>
  );
}
