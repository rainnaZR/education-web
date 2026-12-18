import { Card, Descriptions, Typography } from 'antd';
import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-4">
      <Card>
        <Typography.Title level={4} className="m-0">
          欢迎回来{user?.name ? `，${user.name}` : ''}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mt-2 mb-0">
          当前为 PC 管理端骨架页，业务页面可按 pages 目录逐步接入。
        </Typography.Paragraph>
      </Card>
      <Card title="账号信息">
        <Descriptions column={1}>
          <Descriptions.Item label="姓名">{user?.name ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="角色">{user?.roles?.join('、') || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
