import { ReadOutlined } from '@ant-design/icons';
import { Button, Layout, Space, Typography } from 'antd';
import { Outlet, useNavigate } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { useAuthStore } from '@/stores/auth';

const { Content, Header } = Layout;

export function StudentLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const handleLogout = () => {
    clearAuth();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center justify-between bg-white px-6 text-slate-800">
        <Space size={8}>
          <ReadOutlined className="text-primary text-lg" />
          <span className="text-base font-medium">学生学习平台</span>
        </Space>
        <Space>
          <Typography.Text>{user?.name ?? '同学'}</Typography.Text>
          <Button type="text" onClick={handleLogout}>
            退出
          </Button>
        </Space>
      </Header>
      <Content className="mx-auto w-full max-w-5xl p-6">
        <Outlet />
      </Content>
    </Layout>
  );
}
