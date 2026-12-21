import {
  BookOutlined,
  DashboardOutlined,
  FileTextOutlined,
  LogoutOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import { Button, Layout, Menu, Space, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { useAuthStore } from '@/stores/auth';

const { Content, Header, Sider } = Layout;

const menuItems: MenuProps['items'] = [
  { key: '/', icon: <DashboardOutlined />, label: '首页' },
  {
    key: 'content',
    icon: <ReadOutlined />,
    label: '内容管理',
    children: [
      { key: '/content/units', icon: <BookOutlined />, label: '单元管理' },
      { key: '/content/vocabularies', icon: <FileTextOutlined />, label: '英语单词' },
    ],
  },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const selectedKey = location.pathname === '/' ? '/' : location.pathname;

  const handleLogout = () => {
    clearAuth();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="min-h-screen">
      <Sider theme="dark" width={220}>
        <div className="flex h-16 items-center justify-center text-base font-medium text-white">
          教育管理平台
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={['content']}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="flex items-center justify-end bg-white px-6 text-slate-800">
          <Space>
            <Typography.Text>{user?.name ?? '管理员'}</Typography.Text>
            <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
              退出
            </Button>
          </Space>
        </Header>
        <Content className="p-6">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
