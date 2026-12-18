import { Card, Typography } from 'antd';
import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-4">
      <Card>
        <Typography.Title level={4} className="m-0">
          你好{user?.name ? `，${user.name}` : ''}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mt-2 mb-0">
          欢迎来到学习平台，当前为 PC 学生端骨架页。
        </Typography.Paragraph>
      </Card>
      <Card title="我的信息">
        <Typography.Text>姓名：{user?.name ?? '-'}</Typography.Text>
      </Card>
    </div>
  );
}
