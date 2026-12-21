import { HomeOutlined, LogoutOutlined, ReadOutlined } from '@ant-design/icons';
import { Button, Layout, Menu, Space, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { useAuthStore } from '@/stores/auth';

const { Content, Header } = Layout;

const navItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/units', icon: <ReadOutlined />, label: '单元学习' },
];

export function StudentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const selectedKey = location.pathname.startsWith('/units') ? '/units' : '/';

  const handleLogout = () => {
    clearAuth();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center justify-between bg-white px-6 text-slate-800">
        <Space size={24}>
          <Space size={8}>
            <ReadOutlined className="text-primary text-lg" />
            <span className="text-base font-medium">学生学习平台</span>
          </Space>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedKey]}
            items={navItems}
            onClick={({ key }) => navigate(key)}
            className="border-b-0"
            style={{ minWidth: 240 }}
          />
        </Space>
        <Space>
          <Typography.Text>{user?.name ?? '同学'}</Typography.Text>
          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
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
